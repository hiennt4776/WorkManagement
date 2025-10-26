CREATE TABLE [dbo].[Departments](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[DepartmentName] [nvarchar](500) NOT NULL,
	[CreatedDate] [datetime] NOT NULL,
	[CreatedBy] [int] NULL,
	[UpdatedDate] [datetime] NULL,
	[UpdatedBy] [nvarchar](100) NULL,
	[IsDeleted] [bit] NULL
	CONSTRAINT PK_Department_Id PRIMARY KEY (Id)
)


CREATE TABLE [dbo].[Employees](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FullName] [nvarchar](500) NULL,
	[Email] [nvarchar](100) NULL,
	[PhoneNumber] [varchar](20) NULL,
	[JobStatus] [varchar](50) NULL,
	[Salary] [decimal](10, 2) NULL,
	[DepartmentId] [int] NULL,
	[CreatedDate] [datetime] NULL,
	[CreatedBy] [int] NULL,
	[UpdatedDate] [datetime] NULL,
	[UpdatedBy] [nvarchar](100) NULL,
	[IsDeleted] [bit] NULL
	CONSTRAINT PK_Employee_Id PRIMARY KEY (Id)
)

CREATE TABLE [dbo].[Projects](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ProjectName] [nvarchar](255) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[StartDate] [date] NOT NULL,
	[EndDate] [date] NULL,
	[Budget] [decimal](18, 2) NULL,
	[Status] [nvarchar](50) NULL,
		[ManagementId] [int] NULL,
	[CreatedDate] [datetime] NULL,
	[CreatedBy] [int] NULL,
	[UpdatedDate] [datetime] NULL,
	[UpdatedBy] [int] NULL,
	[IsDeleted] [bit] NULL
	 CONSTRAINT [PK_Project_Id] PRIMARY KEY (Id)
	)

CREATE TABLE [dbo].[Tasks](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ProjectId] [int] NULL,
	[Title] [nvarchar](200) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[AssignedTo] [int] NULL,
	[AssignedBy] [int] NULL,
	[StartDate] [date] NULL,
	[DueDate] [date] NULL,
	[Reason] [nvarchar](500) NULL,
	[Result] [nvarchar](max) NULL,
	[Completed] [date] NULL,
	[Status] [nvarchar](50) NULL,
	[Priority] [nvarchar](20) NULL,
	[CreatedDate] [datetime] NOT NULL,
	[CreatedBy] [nvarchar](100) NULL,
	[UpdatedDate] [datetime] NULL,
	[UpdatedBy] [nvarchar](100) NULL,
	[IsDeleted] [bit] NOT NULL 
	CONSTRAINT [PK_Task_Id] PRIMARY KEY (Id)
	)

	CREATE TABLE [dbo].[Users](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Username] [nvarchar](max) NOT NULL,
	[PasswordHash] [nvarchar](256) NOT NULL,
	[EmployeeId] [int] NULL,
	[CreatedDate] [datetime] NOT NULL,
	[CreatedBy] [int] NULL,
	[UpdatedDate] [datetime] NULL,
	[UpdatedBy] [int] NULL,
	[IsDeleted] [bit] NULL
	CONSTRAINT [PK_User_Id] PRIMARY KEY (Id)
	)

	CREATE TABLE [dbo].[UserRole](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[RoleId] [int] NULL 
	CONSTRAINT [PK_UserRole_Id] PRIMARY KEY (Id)
	)


ALTER TABLE [dbo].[UserRole]   ADD CONSTRAINT [FK_UserRole_Roles] FOREIGN KEY([RoleId])
REFERENCES [dbo].[Roles] ([Id])
GO
ALTER TABLE [dbo].[UserRole] ADD CONSTRAINT [FK_UserRole_Users]  FOREIGN KEY([UserId])
REFERENCES [dbo].[Users] ([Id])
GO

ALTER TABLE [dbo].[Users] ADD CONSTRAINT [FK_Users_Employees] FOREIGN KEY([EmployeeId])
REFERENCES [dbo].[Employees] ([Id])
GO

ALTER TABLE [dbo].[Employees] ADD CONSTRAINT [FK_Employees_Department] FOREIGN KEY([DepartmentId])
REFERENCES [dbo].[Department] ([Id])
GO
ALTER TABLE [dbo].[Tasks]  ADD  CONSTRAINT [FK_Task_AssignedBy] FOREIGN KEY([AssignedBy])
REFERENCES [dbo].[Employees] ([Id])
GO
ALTER TABLE [dbo].[Tasks] ADD  CONSTRAINT [FK_Task_AssignedTo] FOREIGN KEY([AssignedTo])
REFERENCES [dbo].[Employees] ([Id])
GO

ALTER TABLE [dbo].[Tasks]  ADD CONSTRAINT [FK_Task_Projects] FOREIGN KEY([ProjectID])
REFERENCES [dbo].[Projects] ([Id])
GO

ALTER TABLE [dbo].[Tasks]  ADD CONSTRAINT [FK_Task_Projects] FOREIGN KEY([ProjectID])
REFERENCES [dbo].[Projects] ([Id])
GO


ALTER TABLE [dbo].[Projects]  ADD CONSTRAINT [FK_Projects_Manegment] FOREIGN KEY([ManagementId])
REFERENCES [dbo].[Employees] ([Id])
GO



create table ProjectStaffs
(
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[EmployeeId] [int] NULL,
	[ProjectId] [int] NULL,
	[CreatedDate] [datetime] NOT NULL,
	[CreatedBy] [int] NULL,
	[UpdatedDate] [datetime] NULL,
	[UpdatedBy] [int] NULL,
	[IsDeleted] [bit] NULL,
	CONSTRAINT [PK_ProjectStaffs_Id] PRIMARY KEY (Id)
)

ALTER TABLE [dbo].[ProjectStaffs] ADD  CONSTRAINT [FK_ProjectStaffs_EmployeeId] FOREIGN KEY([EmployeeId])
REFERENCES [dbo].[Employees] ([Id])
GO

ALTER TABLE [dbo].[ProjectStaffs]  ADD CONSTRAINT [FK_ProjectStaffs_ProjectId] FOREIGN KEY([ProjectID])
REFERENCES [dbo].[Projects] ([Id])
GO



