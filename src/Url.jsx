import { Delete } from "@mui/icons-material"

const Url = "http://72.61.116.4:3005/"
export const imageUrl = "http://72.61.116.4:3005/"

/**
 * Normalize backend file paths (absolute server paths, Windows paths, relative paths, or full URLs)
 * into a playable/displayable media URL.
 */
export const getMediaUrl = (path) => {
    if (!path || typeof path !== 'string') return '';
    const trimmed = path.trim();
    if (!trimmed) return '';

    // If already a full URL or data URI, return as-is
    if (
        trimmed.startsWith('http://') ||
        trimmed.startsWith('https://') ||
        trimmed.startsWith('data:') ||
        trimmed.startsWith('blob:')
    ) {
        return trimmed;
    }

    /**
     * Normalize all backslashes to forward slashes
     */
    const normalized = trimmed.replace(/\\/g, '/');

    // Try to extract the uploads path from various formats:
    // 1. "/var/www/html/swapify/api/uploads/..." -> "uploads/..."
    // 2. "C:/Moironix projects/bydho/uploads/..." -> "uploads/..."
    // 3. "uploads/..." -> "uploads/..."
    const uploadsMatch = normalized.match(/(?:^|\/)(uploads\/.+)$/i);

    if (uploadsMatch) {
        // Found 'uploads/' in the path
        const cleanPath = uploadsMatch[1];
        const cleanBase = imageUrl.endsWith('/') ? imageUrl : `${imageUrl}/`;
        return `${cleanBase}${cleanPath}`;
    }

    // If no 'uploads/' found, treat as relative path and clean leading slashes
    const cleanPath = normalized.replace(/^\/+/, '');
    const cleanBase = imageUrl.endsWith('/') ? imageUrl : `${imageUrl}/`;
    return `${cleanBase}${cleanPath}`;
};

export const URLS = {
    //Authentication
    Login: Url + "v1/swapify/admin/auth/authLogin",
    GetProfile: Url + "v1/swapify/admin/auth/getAdminProfile",
    UpdateProfileImage: Url + "v1/swapify/admin/auth/editprofilepic",
    UpdateProfileDetails: Url + "v1/swapify/admin/auth/updateAdminProfile",
    ChangePassword: Url + "v1/swapify/admin/auth/changeAdminPassword",
    ForgotPassword: Url + "v1/swapify/admin/auth/generateForgotPasswordOTP",
    VerifyForgotPassword: Url + "v1/swapify/admin/auth/compareForgotPasswordOTP",
    ResetPassword: Url + "v1/swapify/admin/auth/resetPassword",

    //Departments
    DeleteDepartment: Url + "v1/swapify/admin/department/deleteDepartment",
    EditDepartment: Url + "v1/swapify/admin/department/editDepartment",
    AddDepartment: Url + "v1/swapify/admin/department/addDepartment",
    GetAllDepartments: Url + "v1/swapify/admin/department/getAllDepartments",

    //Roles
    DeleteRole: Url + "v1/swapify/admin/role/deleteRole",
    EditRole: Url + "v1/swapify/admin/role/editRole",
    AddRole: Url + "v1/swapify/admin/role/addrole",
    GetAllRoles: Url + "v1/swapify/admin/role/getAllRoles",
    GetRoleById: Url + "v1/swapify/admin/role/getrolebyid",

    //Staff
    DeleteStaff: Url + "v1/swapify/admin/staff/deleteStaff",
    EditStaff: Url + "v1/swapify/admin/staff/editStaff",
    AddStaff: Url + "v1/swapify/admin/staff/addStaff",
    GetAllStaff: Url + "v1/swapify/admin/staff/getAllStaff",
    GetStaffById: Url + "v1/swapify/admin/staff/getstaffbyid",

    //Categories
    DeleteCategory: Url + "v1/swapify/admin/category/deleteCategory",
    EditCategory: Url + "v1/swapify/admin/category/updateCategory",
    AddCategory: Url + "v1/swapify/admin/category/addCategory",
    GetAllCategories: Url + "v1/swapify/admin/category/getAllCategories",

    //SubCategories
    DeleteSubCategory: Url + "v1/swapify/admin/subCategory/delete-single-subcat",
    EditSubCategory: Url + "v1/swapify/admin/subCategory/updateSubCategory",
    AddSubCategory: Url + "v1/swapify/admin/subCategory/addSubCategory",
    GetAllSubCategories: Url + "v1/swapify/admin/subCategory/getAllSubCategory",
    GetSubCategoryById: Url + "v1/swapify/admin/subCategory/getSubCategoryById",

    //Testimonials
    DeleteTestimonial: Url + "v1/swapify/admin/testimonial/deleteTestimonial",
    EditTestimonial: Url + "v1/swapify/admin/testimonial/updateTestimonial",
    AddTestimonial: Url + "v1/swapify/admin/testimonial/addTestimonial",
    GetAllTestimonials: Url + "v1/swapify/admin/testimonial/getAllTestimonials",
    GetTestimonialById: Url + "v1/swapify/admin/testimonial/getTestimonialById",

    //FAQs
    DeleteFaqs: Url + "v1/swapify/admin/faq/deleteFaq",
    EditFaqs: Url + "v1/swapify/admin/faq/updateFaq",
    AddFaqs: Url + "v1/swapify/admin/faq/addFAQ",
    GetAllFaqs: Url + "v1/swapify/admin/faq/getAllFaqs",

    //Notifications
    GetAllNotifications: Url + "v1/swapify/admin/notification/getallnotifications",
    AddNotification: Url + "v1/swapify/admin/notification/addnotification",
    DeleteNotification: Url + "v1/swapify/admin/notification/deletenotification",

    //Brands
    DeleteBrand: Url + "v1/swapify/admin/brand/deletebrand",
    EditBrand: Url + "v1/swapify/admin/brand/editbrand",
    AddBrand: Url + "v1/swapify/admin/brand/addbrand",
    GetAllBrands: Url + "v1/swapify/admin/brand/getallbrands",

    //Banners (App)
    DeleteBanner: Url + "v1/swapify/admin/banner/deletebanner",
    EditBanner: Url + "v1/swapify/admin/banner/updatebanner",
    AddBanner: Url + "v1/swapify/admin/banner/addbanner",
    GetAllBanners: Url + "v1/swapify/admin/banner/getallbanners",

    //Web Banners
    AddWebBanner: Url + "v1/swapify/admin/webBanner/addWebBanner",
    GetAllWebBanners: Url + "v1/swapify/admin/webBanner/getAllWebBanners",
    EditWebBanner: Url + "v1/swapify/admin/webBanner/editWebBanner",
    DeleteWebBanner: Url + "v1/swapify/admin/webBanner/deleteWebBanner",

    //Privacy Policy & Terms and Conditions
    GetPrivacyPolicyTermsAndConditions: Url + "v1/swapify/admin/policy/get",
    EditPrivacyPolicy: Url + "v1/swapify/admin/policy/updateprivacyPolicy",
    EditTermsAndConditions: Url + "v1/swapify/admin/policy/updatetermsAndCondition",

    //Countries
    GetAllCountry: Url + "v1/swapify/admin/country/getallcountrys",
    EditCountry: Url + "v1/swapify/admin/country/editcountry",
    AddCountry: Url + "v1/swapify/admin/country/addcountry",
    DeleteCountry: Url + "v1/swapify/admin/country/deletecountry",

    //Users
    GetUserById: Url + "v1/swapify/admin/docs/getuserview",
    UpdateUserStatus: Url + "v1/swapify/admin/docs/updateuserstatus",
    GetAllUser: Url + "v1/swapify/admin/docs/get-all-users",

    //Reward Points
    GetAllRewardUsers: Url + "v1/swapify/admin/rewardPoints/getAllRewardUsers",
    GetEliteMembers: Url + "v1/swapify/admin/rewardPoints/getEliteMembers",

    //KYC Status
    UpdateKycStatus: Url + "v1/swapify/admin/docs/updateuserkyc",
    GetUsersByKycStatus: Url + "v1/swapify/admin/docs/getkycusers",

    //Products
    GetAllProducts: Url + "v1/swapify/admin/docs/getallproducts",
    GetProductById: Url + "v1/swapify/admin/docs/getproductbyid",
    UpdateProductStatus: Url + "v1/swapify/admin/docs/updateproduct",

    //Charges
    GetCharges: Url + "v1/swapify/admin/charges/get",
    UpdateCharges: Url + "v1/swapify/admin/charges/updatecharges",

    //Orders
    GetAllOrdersByStatus: Url + "v1/swapify/admin/orderDetails/getAdminOrderDetails",
    GetAdminOrderDetails: Url + "v1/swapify/admin/orderDetails/getAdminOrderDetails",
    GetOrderById: Url + "v1/swapify/admin/docs/getorderbyid",
    AssignDeliveryAgent: Url + "v1/swapify/admin/orderDetails/assignDeliveryAgent",
    UpdateDeliveryStatus: Url + "v1/swapify/admin/orderDetails/updateDeliveryStatus",

    //Delivery Agents
    GetAllDeliveryAgents: Url + "v1/swapify/admin/deliveryAgent/getAllDeliveryAgents",
    AddDeliveryAgent: Url + "v1/swapify/admin/deliveryAgent/addDeliveryAgent",
    UpdateDeliveryAgent: Url + "v1/swapify/admin/deliveryAgent/updateDeliveryAgent",

    //Reports
    OrderReports: Url + "v1/swapify/admin/report/order-reports",
    PaymentReports: Url + "v1/swapify/admin/report/payment-reports",
    ExportOrderReports: Url + "v1/swapify/admin/report/export/order-reports",
    ExportPaymentReports: Url + "v1/swapify/admin/report/export/payment-reports",
    GetBuyerWiseOrderReport: Url + "v1/swapify/admin/report/getBuyerWiseOrderReport",
    ExportBuyerWiseOrderReport: Url + "v1/swapify/admin/report/export/buyerWiseOrderReport",
    GetSellerWiseOrderReport: Url + "v1/swapify/admin/report/getSellerWiseOrderReport",
    ExportSellerWiseOrderReport: Url + "v1/swapify/admin/report/export/sellerWiseOrderReport",

    //Tickets
    GetAllTickets: Url + "v1/swapify/admin/adminTickets/getAllTickets",
    GetTicketDetails: Url + "v1/swapify/admin/adminTickets/getTicketDetails",
    ReplyToTicket: Url + "v1/swapify/admin/adminTickets/replyToTicket",
    UpdateTicketStatus: Url + "v1/swapify/admin/adminTickets/updateTicketStatus",
    GetTicketStats: Url + "v1/swapify/admin/adminTickets/getTicketStats",

    //Contact Us
    GetAllContactUs: Url + "v1/swapify/admin/contactus/getAllContactUs",

    //Dashboard
    GetDashboard: Url + "v1/swapify/admin/dashboard/getDashboard",                                                                                                                                                                                                              

    //Specifications
    GetSpecifications: Url + "v1/swapify/admin/specification/getAllSpecifications",
    AddSpecifications: Url + "v1/swapify/admin/specification/addSpecification",

    //Specifications Values
    GetSpecificationValue: Url + "v1/swapify/admin/specificationValue/getAllSpecificationValues",
    AddSpecidicationValue: Url + "v1/swapify/admin/specificationValue/addSpecificationValue",
}