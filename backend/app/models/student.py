from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    admission_no = Column(String(50), unique=True, index=True, nullable=False)
    roll_no = Column(String(30), index=True, nullable=False)
    full_name = Column(String(120), index=True, nullable=False)
    class_name = Column(String(40), index=True, nullable=False)
    section = Column(String(20), default="A", nullable=False)
    stream = Column(String(80), default="", nullable=True)
    father_name = Column(String(120), nullable=True)
    mother_name = Column(String(120), nullable=True)
    phone = Column(String(30), nullable=True)
    email = Column(String(120), nullable=True)
    address = Column(Text, nullable=True)
    dob = Column(String(30), nullable=True)
    gender = Column(String(20), nullable=True)
    aadhaar_no = Column(String(30), nullable=True)
    father_phone = Column(String(30), nullable=True)
    mother_phone = Column(String(30), nullable=True)
    blood_group = Column(String(15), nullable=True)
    category = Column(String(40), nullable=True)
    previous_school = Column(String(200), nullable=True)
    documents_json = Column(Text, default="[]", nullable=True)
    photo_url = Column(String(500), nullable=True)
    annual_fee = Column(Float, default=24000.0, nullable=False)
    tuition_fee = Column(Float, default=0.0, nullable=False)
    transport_fee = Column(Float, default=0.0, nullable=False)
    dress_fee = Column(Float, default=0.0, nullable=False)
    admission_fee = Column(Float, default=0.0, nullable=False)
    additional_charges = Column(Float, default=0.0, nullable=False)
    additional_charges_note = Column(String(200), nullable=True)
    previous_year_debt = Column(Float, default=0.0, nullable=False)
    concession = Column(Float, default=0.0, nullable=False)
    concession_note = Column(String(200), nullable=True)
    opening_paid = Column(Float, default=0.0, nullable=False)
    fee_status = Column(String(30), default="Pending", nullable=False)
    uses_transport = Column(Boolean, default=False, nullable=False)
    village_name = Column(String(120), nullable=True)
    is_new_admission = Column(Boolean, default=False, nullable=False)
    family_group_id = Column(String(60), index=True, nullable=True)
    status = Column(String(30), default="Active", nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    fee_payments = relationship(
        "FeePayment",
        back_populates="student",
        cascade="all, delete-orphan",
        order_by="FeePayment.id.desc()"
    )


class FeePayment(Base):
    __tablename__ = "fee_payments"

    id = Column(Integer, primary_key=True, index=True)
    receipt_no = Column(String(50), unique=True, index=True, nullable=False)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    amount_paid = Column(Float, nullable=False)
    payment_mode = Column(String(40), default="Cash", nullable=False)
    fee_period = Column(String(80), default="Tuition Fee", nullable=False)
    payment_date = Column(String(30), nullable=False)
    remarks = Column(Text, nullable=True)
    collected_by = Column(String(80), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    student = relationship("Student", back_populates="fee_payments")


class ClassFeeStructure(Base):
    __tablename__ = "class_fee_structures"

    id = Column(Integer, primary_key=True, index=True)
    class_name = Column(String(40), unique=True, index=True, nullable=False)
    monthly_fee = Column(Float, default=1500.0, nullable=False)
    admission_charge = Column(Float, default=0.0, nullable=False)
    annual_months = Column(Integer, default=12, nullable=False)


class TransportVillage(Base):
    __tablename__ = "transport_villages"

    id = Column(Integer, primary_key=True, index=True)
    village_name = Column(String(120), unique=True, index=True, nullable=False)
    monthly_fee = Column(Float, default=500.0, nullable=False)
