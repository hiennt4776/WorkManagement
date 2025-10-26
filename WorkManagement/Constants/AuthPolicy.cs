namespace WorkManagement.Constants
{
    public class AuthPolicy
    {
        public static readonly string RoleBasedPolicy = "RoleBasedPolicy";
    }
    public class JWTClaims
    {
        public static readonly string ID = "Id";
        public static readonly string USERNAME = "Username";
        public static readonly string ROLES = "Roles";
    }
    public class UserRoleValue
    {
        public static readonly string ADMIN = "ADMIN";
        public static readonly string DIRECTOR = "DIRECTOR";
        public static readonly string MANAGER = "MANAGER";
        public static readonly string STAFF = "STAFF";
    }
}

