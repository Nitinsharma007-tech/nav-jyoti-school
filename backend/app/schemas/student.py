from pydantic import BaseModel, Field
from typing import Optional, List


class StudentDocumentItem(BaseModel):
    id: str
    title: str
    doc_type: str = "Document"
    url: str
    file_name: Optional[str] = ""
    uploaded_at: Optional[str] = ""


class StudentBase(BaseModel):
    admission_no: str
    roll_no: str
    full_name: str
    class_name: str
    section: str = "A"
    stream: Optional[str] = ""
    father_name: Optional[str] = ""
    mother_name: Optional[str] = ""
    phone: Optional[str] = ""
    email: Optional[str] = ""
    address: Optional[str] = ""
    dob: Optional[str] = ""
    gender: Optional[str] = ""
    aadhaar_no: Optional[str] = ""
    father_phone: Optional[str] = ""
    mother_phone: Optional[str] = ""
    blood_group: Optional[str] = ""
    category: Optional[str] = ""
    previous_school: Optional[str] = ""
    documents: List[StudentDocumentItem] = []
    photo_url: Optional[str] = ""
    annual_fee: float = Field(default=24000.0, ge=0)
    tuition_fee: float = Field(default=0.0, ge=0)
    transport_fee: float = Field(default=0.0, ge=0)
    dress_fee: float = Field(default=0.0, ge=0)
    admission_fee: float = Field(default=0.0, ge=0)
    additional_charges: float = Field(default=0.0, ge=0)
    additional_charges_note: Optional[str] = ""
    previous_year_debt: float = Field(default=0.0, ge=0)
    concession: float = Field(default=0.0, ge=0)
    concession_note: Optional[str] = ""
    opening_paid: float = Field(default=0.0, ge=0)
    fee_status: str = "Pending"
    uses_transport: bool = False
    village_name: Optional[str] = ""
    is_new_admission: bool = False
    family_group_id: Optional[str] = ""
    status: str = "Active"


class StudentCreate(StudentBase):
    pass


class StudentUpdate(BaseModel):
    admission_no: Optional[str] = None
    roll_no: Optional[str] = None
    full_name: Optional[str] = None
    class_name: Optional[str] = None
    section: Optional[str] = None
    stream: Optional[str] = None
    father_name: Optional[str] = None
    mother_name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    dob: Optional[str] = None
    gender: Optional[str] = None
    aadhaar_no: Optional[str] = None
    father_phone: Optional[str] = None
    mother_phone: Optional[str] = None
    blood_group: Optional[str] = None
    category: Optional[str] = None
    previous_school: Optional[str] = None
    documents: Optional[List[StudentDocumentItem]] = None
    photo_url: Optional[str] = None
    annual_fee: Optional[float] = Field(default=None, ge=0)
    tuition_fee: Optional[float] = Field(default=None, ge=0)
    transport_fee: Optional[float] = Field(default=None, ge=0)
    dress_fee: Optional[float] = Field(default=None, ge=0)
    admission_fee: Optional[float] = Field(default=None, ge=0)
    additional_charges: Optional[float] = Field(default=None, ge=0)
    additional_charges_note: Optional[str] = None
    previous_year_debt: Optional[float] = Field(default=None, ge=0)
    concession: Optional[float] = Field(default=None, ge=0)
    concession_note: Optional[str] = None
    opening_paid: Optional[float] = Field(default=None, ge=0)
    fee_status: Optional[str] = None
    uses_transport: Optional[bool] = None
    village_name: Optional[str] = None
    is_new_admission: Optional[bool] = None
    status: Optional[str] = None


class ClassFeeItem(BaseModel):
    class_name: str
    monthly_fee: float = Field(default=0.0, ge=0)
    admission_charge: float = Field(default=0.0, ge=0)
    annual_months: int = Field(default=12, ge=1, le=12)


class ClassFeeBulkUpdate(BaseModel):
    classes: List[ClassFeeItem]
    recalculate_students: bool = False


class TransportVillageCreate(BaseModel):
    village_name: str
    monthly_fee: float = Field(..., ge=0)


class TransportVillageResponse(BaseModel):
    id: int
    village_name: str
    monthly_fee: float

    class Config:
        from_attributes = True


class BulkPromoteRequest(BaseModel):
    student_ids: List[int]
    target_class: str
    carry_forward_debt: bool = True


class BulkDeleteRequest(BaseModel):
    student_ids: List[int]


class PendingNoticeSendRequest(BaseModel):
    student_ids: List[int]
    template: str


class FeeStructureUpdate(BaseModel):
    tuition_fee: float = Field(default=0.0, ge=0)
    transport_fee: float = Field(default=0.0, ge=0)
    dress_fee: float = Field(default=0.0, ge=0)
    admission_fee: float = Field(default=0.0, ge=0)
    additional_charges: float = Field(default=0.0, ge=0)
    additional_charges_note: Optional[str] = ""
    previous_year_debt: float = Field(default=0.0, ge=0)
    concession: float = Field(default=0.0, ge=0)
    concession_note: Optional[str] = ""
    opening_paid: float = Field(default=0.0, ge=0)
    fee_status: str = "Pending"


class FeePaymentCreate(BaseModel):
    amount_paid: float = Field(..., gt=0)
    receipt_no: Optional[str] = None
    payment_mode: str = "Cash"
    fee_period: str = "Tuition Fee"
    fee_upto: Optional[str] = ""
    payment_date: Optional[str] = None
    remarks: Optional[str] = ""
    concession: float = Field(default=0.0, ge=0)
    concession_note: Optional[str] = ""
    apply_to_family: bool = True


class SiblingLinkRequest(BaseModel):
    class_name: Optional[str] = None
    roll_no: Optional[str] = None
    admission_no: Optional[str] = None


class SiblingSummary(BaseModel):
    id: int
    admission_no: str
    roll_no: str
    full_name: str
    class_name: str
    section: str
    tuition_fee: float = 0.0
    transport_fee: float = 0.0
    dress_fee: float = 0.0
    admission_fee: float = 0.0
    additional_charges: float = 0.0
    previous_year_debt: float = 0.0
    concession: float = 0.0
    annual_fee: float = 0.0
    total_paid: float = 0.0
    balance_due: float = 0.0


class FeePaymentResponse(BaseModel):
    id: int
    receipt_no: str
    student_id: int
    amount_paid: float
    payment_mode: str
    fee_period: str
    payment_date: str
    remarks: Optional[str] = ""
    collected_by: Optional[str] = ""

    class Config:
        from_attributes = True


class StudentResponse(StudentBase):
    id: int
    total_paid: float = 0.0
    balance_due: float = 0.0
    family_total_fee: float = 0.0
    family_total_paid: float = 0.0
    family_balance_due: float = 0.0
    siblings: List[SiblingSummary] = []
    fee_payments: List[FeePaymentResponse] = []

    class Config:
        from_attributes = True


class ImportStudentsResponse(BaseModel):
    created: int
    updated: int
    skipped: int
    errors: List[str] = []
