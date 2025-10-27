-- Add indexes and constraints
USE MusicEventsDb;
GO

-- Add indexes for frequently queried columns
CREATE NONCLUSTERED INDEX IX_Events_EventDate ON dbo.Events(EventDate);
CREATE NONCLUSTERED INDEX IX_Events_Title ON dbo.Events(Title);

-- Add check constraint to ensure EventDate is not in the past
ALTER TABLE dbo.Events
ADD CONSTRAINT CK_Events_EventDate 
CHECK (EventDate >= GETUTCDATE());

-- Add check constraint for Title length
ALTER TABLE dbo.Events
ADD CONSTRAINT CK_Events_Title_Length 
CHECK (LEN(Title) >= 3);

-- Default constraint for CreatedAt
ALTER TABLE dbo.Events
ADD CONSTRAINT DF_Events_CreatedAt 
DEFAULT SYSUTCDATETIME() FOR CreatedAt;