from pydantic import BaseModel, validator # tool used to add custom logics to check data is valid or not
from typing import Optional

class VPNCreate(BaseModel):
    reason: str
    user_notes: str

class VPNUpdate(BaseModel):
    status: str  # approved or rejected
    admin_comment: Optional[str] = None
    
    @validator('admin_comment', always=True)
    def check_comment_for_rejection(cls, v, values):
        comment_context = v.strip() if v else None
        if values.get('status') == 'rejected' and not comment_context:
            raise ValueError('Admin comment is required when rejecting a request')
        return v # the admin should give a reason for rejection else it is reflected as errors  and if the admin approve the request without any reason it doesnot through the error it accept the situation.
    