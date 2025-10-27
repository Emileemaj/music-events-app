CREATE PROCEDURE usp_DeleteEvent
    @Id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    DELETE FROM Events
    WHERE Id = @Id;
    
    SELECT @@ROWCOUNT as DeletedCount;
END;