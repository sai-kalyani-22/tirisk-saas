from pydantic import BaseModel, Field, field_validator


def validate_email_value(value: str) -> str:
    clean = value.strip().lower()
    if "@" not in clean or "." not in clean.rsplit("@", 1)[-1]:
        raise ValueError("Enter a valid email address.")
    return clean


class ReliabilityCurve(BaseModel):
    bin_centres: list[float]
    obs_freq: list[float | None]
    pred_freq: list[float | None]


class ThresholdRow(BaseModel):
    threshold: float
    precision: float
    recall: float
    f1: float


class SegmentMetric(BaseModel):
    segment: str
    n: int
    positive_rate: float
    mean_predicted: float
    auc: float | None = None


class DataReadiness(BaseModel):
    n_rows: int
    n_positives: int
    n_negatives: int
    positive_rate: float
    score_min: float
    score_max: float
    score_mean: float
    n_unique_scores: int
    has_segment: bool
    n_segments: int
    warnings: list[str] = Field(default_factory=list)


class CalibrationResponse(BaseModel):
    auc: float
    auc_ci_lo: float
    auc_ci_hi: float
    ks: float
    gini: float
    brier_uncal: float
    brier_cal: float
    ece_uncal: float
    ece_cal: float
    reliability_curve: ReliabilityCurve
    threshold_table: list[ThresholdRow]
    n_rows: int
    n_positives: int
    positive_rate: float
    methodology_version: str
    input_sha256: str
    data_readiness: DataReadiness
    segment_audit: list[SegmentMetric] | None = None


class StoredRecordResponse(BaseModel):
    success: bool
    stored: bool
    id: str | None = None
    message: str | None = None


class LeadRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    company: str = Field(min_length=1, max_length=160)
    email: str = Field(min_length=3, max_length=254)
    service: str | None = Field(default=None, max_length=120)
    message: str | None = Field(default=None, max_length=2000)
    source_page: str | None = Field(default=None, max_length=255)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        return validate_email_value(value)


class SubscriptionInterestRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    company: str | None = Field(default=None, max_length=160)
    plan: str = Field(min_length=1, max_length=80)
    role: str | None = Field(default=None, max_length=120)
    use_case: str | None = Field(default=None, max_length=2000)
    status: str = Field(default="interested", max_length=80)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        return validate_email_value(value)


class ReportDownloadRequest(BaseModel):
    report_name: str = Field(min_length=1, max_length=255)
    email: str | None = Field(default=None, max_length=254)
    company: str | None = Field(default=None, max_length=160)
    source_page: str | None = Field(default=None, max_length=255)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str | None) -> str | None:
        return validate_email_value(value) if value else None


class AuditEventRequest(BaseModel):
    event_type: str = Field(min_length=1, max_length=120)
    status: str = Field(min_length=1, max_length=80)
    metadata: dict = Field(default_factory=dict)
