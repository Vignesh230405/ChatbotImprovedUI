-- ATS Data - PostgreSQL Schema for mech_engine_db
-- Run: psql -U postgres -d mech_engine_db -f init_postgres.sql

CREATE TABLE IF NOT EXISTS production (
    day VARCHAR(50),
    production_count INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS machine (
    machine_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255),
    line_id VARCHAR(50),
    plant VARCHAR(100),
    active BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS work_status (
    id SERIAL PRIMARY KEY,
    worker VARCHAR(100),
    shift VARCHAR(50),
    shift_time VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS shift (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    groupnm VARCHAR(100),
    "startTime" VARCHAR(20),
    "endTime" VARCHAR(20),
    remarks TEXT,
    enable BOOLEAN DEFAULT true,
    active BOOLEAN DEFAULT true,
    createdby VARCHAR(100),
    createdatetime TIMESTAMP,
    modifiedby VARCHAR(100),
    deletedby VARCHAR(100),
    deleteddatetime TIMESTAMP
);

CREATE TABLE IF NOT EXISTS line (
    line_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255),
    remarks TEXT,
    code VARCHAR(50),
    "costCentre" VARCHAR(50),
    "costCentreName" VARCHAR(100),
    plant VARCHAR(100),
    active BOOLEAN DEFAULT true,
    createdby VARCHAR(100),
    createdatetime TIMESTAMP,
    modifiedby VARCHAR(100),
    modifeddatetime TIMESTAMP,
    deletedby VARCHAR(100),
    deleteddatetime TIMESTAMP
);

CREATE TABLE IF NOT EXISTS production_data (
    id SERIAL PRIMARY KEY,
    "createdDate" VARCHAR(50),
    "L1Name" VARCHAR(100),
    plant VARCHAR(100),
    line VARCHAR(100),
    "partNumber" VARCHAR(100),
    "machineName" VARCHAR(100),
    "startTime" VARCHAR(50),
    "EndTime" VARCHAR(50),
    hour VARCHAR(20),
    shift VARCHAR(50),
    actual DOUBLE PRECISION,
    target DOUBLE PRECISION,
    "totalTime" DOUBLE PRECISION,
    "availableTime" DOUBLE PRECISION,
    "scheduledDowntime" DOUBLE PRECISION,
    "updateDate" VARCHAR(50),
    availability DOUBLE PRECISION,
    "productionTime" DOUBLE PRECISION,
    "cycleTime" DOUBLE PRECISION,
    "fttLoss" DOUBLE PRECISION,
    oee DOUBLE PRECISION,
    quality DOUBLE PRECISION,
    "downTime" DOUBLE PRECISION,
    "totalSlowRunning" DOUBLE PRECISION,
    "totalMicroStoppage" DOUBLE PRECISION,
    "totalIdleTime" DOUBLE PRECISION,
    "totalCycleTime" DOUBLE PRECISION,
    parts_percycle INTEGER
);

CREATE TABLE IF NOT EXISTS "ProductionLog" (
    "LogID" VARCHAR(100) PRIMARY KEY,
    "LogType" VARCHAR(100) NOT NULL,
    "LogCategory" VARCHAR(100) DEFAULT 'General',
    "Priority" VARCHAR(50) DEFAULT 'Medium',
    "LogDescription" TEXT NOT NULL,
    "LogStatus" VARCHAR(50) DEFAULT 'Open',
    "RaisedBy" VARCHAR(100) DEFAULT 'System',
    "RaisedOn" VARCHAR(50) DEFAULT 'NoDate',
    "ResolvedBy" VARCHAR(100),
    "ResolvedOn" VARCHAR(50),
    "Comments" TEXT DEFAULT 'No comments',
    "IntimatedOn" VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS "Reminder" (
    "RemID" VARCHAR(100) PRIMARY KEY,
    "RemDate" VARCHAR(50) NOT NULL,
    "RemDesc" TEXT NOT NULL,
    "CreatedBy" VARCHAR(100) NOT NULL,
    "CreatedOn" VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending'
);

INSERT INTO production (day, production_count) VALUES ('2025-01-01', 150), ('2025-01-02', 165);
