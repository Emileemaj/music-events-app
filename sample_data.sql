-- Insert sample events
USE MusicEventsDb;
GO

-- Test Event 1: Future Concert
EXEC usp_InsertEvent 
    @Title = 'Summer Jazz Festival',
    @EventDate = '2026-07-15 18:00:00',
    @Location = 'Central Park Amphitheater',
    @Description = 'Annual jazz festival featuring local and international artists';

-- Test Event 2: Classical Concert
EXEC usp_InsertEvent 
    @Title = 'Symphony No. 9',
    @EventDate = '2026-01-01 19:30:00',
    @Location = 'City Concert Hall',
    @Description = 'New Year''s concert featuring Beethoven''s Symphony No. 9';

-- Test Event 3: Rock Concert
EXEC usp_InsertEvent 
    @Title = 'Rock the Night',
    @EventDate = '2025-12-31 20:00:00',
    @Location = 'Stadium Arena',
    @Description = 'New Year''s Eve rock concert spectacular';

-- Verify the data
EXEC usp_GetEvents;