Database Schema - GramVikas
1. Database Configuration
Engine: SQLite (sqlite:///./gramvikas.db)

ORM: SQLAlchemy

Migrations: Alembic

Constraints: As a local prototype, foreign key constraints are strictly enforced at the SQLite level (PRAGMA foreign_keys = ON).

2. Table Definitions
2.1 users
Column Name	SQLAlchemy Type	Constraints / Relations	Description
id	Integer	Primary Key, Auto-increment	Unique identifier for the user.
role	String(50)	Not Null	CITIZEN or PANCHAYAT_OFFICIAL.
phone_number	String(15)	Unique, Not Null	Primary login credential.
password_hash	String(255)	Not Null	Bcrypt hashed password.
created_at	DateTime	Default: utcnow()	Account creation timestamp.
2.2 villages
Column Name	SQLAlchemy Type	Constraints / Relations	Description
id	Integer	Primary Key, Auto-increment	Unique village identifier.
name	String(100)	Not Null	Village name.
district	String(100)	Not Null	District name.
state	String(100)	Not Null	State name.
latitude	Float	Nullable	
For GIS mapping. 
DOCX

longitude	Float	Nullable	
For GIS mapping. 
DOCX

2.3 citizen_profiles
Column Name	SQLAlchemy Type	Constraints / Relations	Description
id	Integer	Primary Key, Auto-increment	Profile identifier.
user_id	Integer	FK (users.id), Unique	1:1 relationship with user account.
village_id	Integer	FK (villages.id)	M:1 relationship with village.
full_name	String(100)	Not Null	Citizen's full name.
age	Integer	Nullable	Demographic data.
occupation	String(100)	Nullable	E.g., Farmer, Artisan.
income_range	String(50)	Nullable	
Used for scheme matching. 
DOCX

land_ownership	Float	Nullable	Acres owned (used for agri schemes).
2.4 schemes (Cached from Public APIs)
Column Name	SQLAlchemy Type	Constraints / Relations	Description
id	Integer	Primary Key, Auto-increment	Internal scheme ID.
external_api_id	String(100)	Unique, Nullable	ID from myScheme / data.gov.in.
name	String(255)	Not Null	Scheme title.
category	String(100)	Not Null	
E.g., Agriculture, Education. 
DOCX

eligibility_json	JSON	Not Null	Structured rule attributes for matching.
description	Text	Not Null	Full scheme description.
source_url	String(255)	Nullable	Link to the official government source.
2.5 applications
Column Name	SQLAlchemy Type	Constraints / Relations	Description
id	Integer	Primary Key, Auto-increment	Unique application ID.
profile_id	Integer	FK (citizen_profiles.id)	Applicant.
scheme_id	Integer	FK (schemes.id)	Applied scheme.
status	String(50)	Default: 'Applied'	
Applied/Under Review/Approved/Rejected. 
DOCX

submitted_at	DateTime	Default: utcnow()	Timestamp of application.
2.6 documents (Encrypted Local Storage)
Column Name	SQLAlchemy Type	Constraints / Relations	Description
id	Integer	Primary Key, Auto-increment	Unique document ID.
application_id	Integer	FK (applications.id)	Application context.
profile_id	Integer	FK (citizen_profiles.id)	Owner context.
document_type	String(100)	Not Null	
Identity proof, Address proof, etc. 
DOCX

hashed_filename	String(255)	Unique, Not Null	Cryptographic hash masking original name.
encrypted_path	String(255)	Not Null	Local system path to encrypted .enc file.
status	String(50)	Default: 'Pending'	Pending, Verified, Rejected.
2.7 grievances
Column Name	SQLAlchemy Type	Constraints / Relations	Description
id	Integer	Primary Key, Auto-increment	Unique grievance ID.
profile_id	Integer	FK (citizen_profiles.id)	Reporter.
village_id	Integer	FK (villages.id)	Village jurisdiction.
category	String(100)	Not Null	E.g., Water, Electricity.
description	Text	Not Null	Complaint details.
status	String(50)	Default: 'Submitted'	
Submitted/In Progress/Resolved. 
DOCX

resolution_note	Text	Nullable	
Notes provided by Panchayat Official. 
DOCX

2.8 village_metrics
Column Name	SQLAlchemy Type	Constraints / Relations	Description
id	Integer	Primary Key, Auto-increment	Metric record ID.
village_id	Integer	FK (villages.id)	Associated village.
water_score	Integer	Nullable	
0-100 scale. 
DOCX

roads_score	Integer	Nullable	
0-100 scale. 
DOCX

health_score	Integer	Nullable	
0-100 scale. 
DOCX

village_pulse	Integer	Nullable	
Aggregate score. 
DOCX

recorded_at	DateTime	Default: utcnow()	Timestamp for historical tracking.