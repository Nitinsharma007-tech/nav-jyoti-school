from datetime import datetime, timedelta, timezone
import hashlib
import hmac
import time
from typing import Any, Union, Optional
from urllib.parse import urlencode
import bcrypt
from jose import jwt, JWTError
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/token")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(
            plain_password.encode('utf-8'),
            hashed_password.encode('utf-8')
        )
    except Exception:
        return False

def get_password_hash(password: str) -> str:
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

def create_access_token(subject: Union[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode = {"exp": expire, "sub": str(subject)}
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    from app.models.user import User
    
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = db.query(User).filter((User.username == username) | (User.email == username)).first()
    if user is None:
        raise credentials_exception
    return user

def get_current_active_admin(current_user = Depends(get_current_user)):
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user account")
    if current_user.role not in ["superadmin", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User does not have necessary administrative privileges"
        )
    return current_user


def _media_hmac(resource: str, exp: str) -> str:
    msg = f"{resource}|{exp}".encode("utf-8")
    return hmac.new(settings.SECRET_KEY.encode("utf-8"), msg, hashlib.sha256).hexdigest()


def sign_media_url(url: str, ttl_seconds: int = 3600) -> str:
    """Attach a short-lived HMAC signature to private student media URLs."""
    if not url:
        return ""
    if url.startswith("/uploads/student_management/") or (
        url.startswith("/api/upload/gdrive/") and not url.startswith("/api/upload/gdrive/public/")
    ):
        base = url.split("?", 1)[0]
        exp = str(int(time.time()) + ttl_seconds)
        sig = _media_hmac(base, exp)
        return f"{base}?{urlencode({'exp': exp, 'sig': sig})}"
    return url


def verify_media_signature(resource: str, exp: Optional[str], sig: Optional[str]) -> bool:
    if not exp or not sig:
        return False
    try:
        if int(exp) < int(time.time()):
            return False
    except ValueError:
        return False
    expected = _media_hmac(resource, exp)
    return hmac.compare_digest(expected, sig)


def has_admin_or_signed_access(
    resource: str,
    authorization: Optional[str],
    exp: Optional[str],
    sig: Optional[str],
    db: Session,
) -> bool:
    """Authorize either via valid short-lived signature or valid admin Bearer JWT."""
    if verify_media_signature(resource, exp, sig):
        return True
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
        try:
            user = get_current_user(token=token, db=db)
            return bool(user and user.is_active and user.role in ["superadmin", "admin"])
        except HTTPException:
            return False
    return False
    return current_user
