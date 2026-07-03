
export type Language = 'en' | 'vi';

export const translations = {
  en: {
    title: "Disaster Relief AI Assistant",
    about: "About",
    back: "Back",
    searchHistory: "Search History",
    clearHistory: "(Clear All)",
    disasterTypeLabel: "Disaster Type (Optional):",
    describeLabel: "Describe the disaster scenario:",
    describePlaceholder: "e.g., 'Major flooding in Jakarta, Indonesia. Reports of trapped residents in residential areas, need for immediate evacuation and medical supplies.'",
    geoInfo: "Info: Geolocation access is recommended for more localized results. Results might be less localized. Please enable it in your browser settings if prompted.",
    notificationSettings: "Notifications Settings",
    notificationDesc: "Enable desktop notifications to receive critical alerts for new 'alert' status locations and significant updates on the map, even when the app is in the background.",
    statusPending: "Status: Pending/Not requested. Click below to enable.",
    enableNotifications: "Enable Notifications",
    statusGranted: "Status: Granted. You will receive alerts for critical updates.",
    statusDenied: "Status: Denied. Please enable them in your browser settings to receive critical alerts.",
    error: "Error:",
    getReliefData: "Get Relief Data",
    generating: "Generating...",
    analysisTitle: "AI-Generated Relief Analysis:",
    severity: "Severity",
    affectedAreas: "Affected Areas on Map:",
    filterMapLabel: "Filter map locations:",
    filterPlaceholder: "e.g., 'hospital', 'shelter', 'trapped'",
    filterHelp: "Type keywords to show only matching locations on the map.",
    exportGeoJSON: "Export Map Data (GeoJSON)",
    clearAll: "Clear All Results",
    sources: "Sources",
    mapLoading: "Loading map... Please ensure Google Maps API key is correctly configured and the script is loaded.",
    clusterTitle: "Cluster of {count} locations",
    locationDetails: "Location Details",
    category: "Category",
    noDescription: "No description available.",
    clusterContains: "Contains", // New
    // Drawing Features
    enableDrawing: "Enable Drawing Mode",
    disableDrawing: "Disable Drawing Mode",
    analyzeArea: "Analyze Selected Area",
    drawingHint: "Draw a shape on the map to define an area of interest.",
    areaSelected: "Area selected.",
    clearDrawing: "Clear Drawing",
    // About Page
    aboutTitle: "About the Disaster Relief AI Assistant",
    purposeTitle: "Purpose",
    purposeText: "The Disaster Relief AI Assistant is an innovative application designed to leverage the power of Artificial Intelligence, real-time data, and geographical information to optimize disaster response efforts worldwide. Its primary goal is to help rescue teams quickly identify, prioritize, and locate individuals and areas most in need during various natural disasters such as floods, hurricanes, earthquakes, and wildfires.",
    featuresTitle: "Key Features",
    featuresList: [
      "AI-Powered Analysis: Utilizes the Google Gemini API to process disaster scenarios.",
      "Google Maps Visualization: Displays affected areas and key locations on an interactive map.",
      "Marker Clustering: Automatically groups nearby markers for better readability.",
      "Custom Area Analysis: Draw specific regions on the map to get targeted AI analysis.",
      "Custom Icons & Status Updates: Uses distinct icons and simulates real-time status changes.",
      "Actionable Notifications: Sends desktop notifications for critical alerts.",
      "GeoJSON Export: Allows export of location data for GIS tools.",
      "Disaster Type Filtering: Filters insights by specific disaster types.",
      "Localized Grounding: Leverages user geolocation for relevant results."
    ],
    helpTitle: "How it Helps",
    helpText: "By integrating social network data, real-time information, and powerful AI, this assistant helps:",
    helpList: [
      "Pinpoint individuals and communities most affected by a disaster.",
      "Identify critical infrastructure damage or available resources.",
      "Provide actionable data to guide rescue operations.",
      "Improve situational awareness for emergency responders."
    ],
    dataSourcesTitle: "Data Sources",
    dataSourcesText: "The application primarily uses the Google Gemini API for its core AI capabilities. To ensure information is current and geographically relevant, it utilizes Google Search Grounding and Google Maps Grounding tools provided by the Gemini API.",
    privacyTitle: "Privacy",
    privacyList: [
      "Geolocation: Used exclusively for localized search results and not stored.",
      "API Keys: Managed externally; the app does not collect personal keys.",
      "Notifications: Opt-in only."
    ],
    backToApp: "Back to Main App",
    // Disaster Types
    disasterTypes: {
      All: "All",
      Flood: "Flood",
      Hurricane: "Hurricane",
      Earthquake: "Earthquake",
      Wildfire: "Wildfire",
      Blizzard: "Blizzard",
      Tornado: "Tornado",
      Tsunami: "Tsunami",
      Drought: "Drought"
    },
    // Severity Levels
    severityLevels: {
      Low: "Low",
      Medium: "Medium",
      High: "High",
      Critical: "Critical"
    },
    // Categories
    categories: {
      hospital: "Hospital",
      shelter: "Shelter",
      alert: "Alert",
      general: "General"
    }
  },
  vi: {
    title: "Trợ Lý AI Cứu Trợ Thiên Tai",
    about: "Giới thiệu",
    back: "Quay lại",
    searchHistory: "Lịch sử tìm kiếm",
    clearHistory: "(Xóa tất cả)",
    disasterTypeLabel: "Loại thiên tai (Tùy chọn):",
    describeLabel: "Mô tả tình huống thiên tai:",
    describePlaceholder: "Ví dụ: 'Lũ lụt nghiêm trọng tại Hà Nội. Báo cáo có người dân bị mắc kẹt trong khu dân cư, cần sơ tán khẩn cấp và vật tư y tế.'",
    geoInfo: "Thông tin: Quyền truy cập vị trí được khuyến nghị để có kết quả địa phương hóa tốt hơn. Vui lòng bật trong cài đặt trình duyệt nếu được nhắc.",
    notificationSettings: "Cài đặt thông báo",
    notificationDesc: "Bật thông báo trên màn hình để nhận cảnh báo quan trọng về các địa điểm 'nguy hiểm' mới và cập nhật bản đồ, ngay cả khi ứng dụng đang chạy nền.",
    statusPending: "Trạng thái: Đang chờ/Chưa yêu cầu. Nhấp bên dưới để bật.",
    enableNotifications: "Bật thông báo",
    statusGranted: "Trạng thái: Đã cấp quyền. Bạn sẽ nhận được các cảnh báo quan trọng.",
    statusDenied: "Trạng thái: Bị từ chối. Vui lòng bật trong cài đặt trình duyệt để nhận cảnh báo.",
    error: "Lỗi:",
    getReliefData: "Lấy dữ liệu cứu trợ",
    generating: "Đang tạo...",
    analysisTitle: "Phân tích cứu trợ từ AI:",
    severity: "Mức độ nghiêm trọng",
    affectedAreas: "Các khu vực bị ảnh hưởng trên bản đồ:",
    filterMapLabel: "Lọc địa điểm trên bản đồ:",
    filterPlaceholder: "Ví dụ: 'bệnh viện', 'nơi trú ẩn', 'mắc kẹt'",
    filterHelp: "Nhập từ khóa để chỉ hiển thị các địa điểm phù hợp trên bản đồ.",
    exportGeoJSON: "Xuất dữ liệu bản đồ (GeoJSON)",
    clearAll: "Xóa tất cả kết quả",
    sources: "Nguồn tham khảo",
    mapLoading: "Đang tải bản đồ... Vui lòng đảm bảo khóa API Google Maps đã được cấu hình chính xác.",
    clusterTitle: "Nhóm {count} địa điểm",
    locationDetails: "Chi tiết địa điểm",
    category: "Danh mục",
    noDescription: "Không có mô tả.",
    clusterContains: "Bao gồm", // New
    // Drawing Features
    enableDrawing: "Bật chế độ vẽ",
    disableDrawing: "Tắt chế độ vẽ",
    analyzeArea: "Phân tích khu vực đã chọn",
    drawingHint: "Vẽ một hình trên bản đồ để chọn khu vực quan tâm.",
    areaSelected: "Đã chọn khu vực.",
    clearDrawing: "Xóa hình vẽ",
    // About Page
    aboutTitle: "Về Trợ Lý AI Cứu Trợ Thiên Tai",
    purposeTitle: "Mục đích",
    purposeText: "Trợ Lý AI Cứu Trợ Thiên Tai là một ứng dụng sáng tạo được thiết kế để tận dụng sức mạnh của Trí tuệ nhân tạo, dữ liệu thời gian thực và thông tin địa lý để tối ưu hóa các nỗ lực ứng phó thiên tai trên toàn thế giới. Mục tiêu chính là giúp các đội cứu hộ nhanh chóng xác định, ưu tiên và định vị các cá nhân và khu vực cần giúp đỡ nhất trong các thảm họa thiên nhiên.",
    featuresTitle: "Tính năng chính",
    featuresList: [
      "Phân tích hỗ trợ AI: Sử dụng Google Gemini API để xử lý các tình huống thiên tai.",
      "Trực quan hóa Google Maps: Hiển thị các khu vực bị ảnh hưởng và các địa điểm chính trên bản đồ tương tác.",
      "Gom nhóm địa điểm: Tự động nhóm các điểm đánh dấu gần nhau để dễ quan sát.",
      "Phân tích khu vực tùy chỉnh: Vẽ các khu vực cụ thể trên bản đồ để nhận phân tích AI mục tiêu.",
      "Biểu tượng tùy chỉnh & Cập nhật trạng thái: Sử dụng các biểu tượng riêng biệt và mô phỏng thay đổi trạng thái thời gian thực.",
      "Thông báo hành động: Gửi thông báo trên màn hình cho các cảnh báo quan trọng.",
      "Xuất GeoJSON: Cho phép xuất dữ liệu vị trí cho các công cụ GIS.",
      "Lọc loại thiên tai: Người dùng có thể chọn loại thiên tai cụ thể để nhận thông tin chi tiết hơn.",
      "Định vị địa phương: Tận dụng vị trí người dùng để cung cấp kết quả phù hợp."
    ],
    helpTitle: "Lợi ích",
    helpText: "Bằng cách tích hợp dữ liệu mạng xã hội, thông tin thời gian thực và AI mạnh mẽ, trợ lý này giúp:",
    helpList: [
      "Xác định các cá nhân và cộng đồng bị ảnh hưởng nặng nề nhất.",
      "Xác định thiệt hại cơ sở hạ tầng quan trọng hoặc các nguồn lực sẵn có.",
      "Cung cấp dữ liệu hành động để hướng dẫn các hoạt động cứu hộ.",
      "Cải thiện nhận thức tình huống cho những người ứng cứu khẩn cấp."
    ],
    dataSourcesTitle: "Nguồn dữ liệu",
    dataSourcesText: "Ứng dụng chủ yếu sử dụng Google Gemini API cho các khả năng AI cốt lõi. Để đảm bảo thông tin cập nhật và phù hợp về mặt địa lý, ứng dụng sử dụng các công cụ Google Search Grounding và Google Maps Grounding.",
    privacyTitle: "Quyền riêng tư",
    privacyList: [
      "Vị trí địa lý: Chỉ được sử dụng cho các kết quả tìm kiếm địa phương và không được lưu trữ.",
      "Khóa API: Được quản lý bên ngoài; ứng dụng không thu thập khóa cá nhân của bạn.",
      "Thông báo: Chỉ khi bạn cho phép."
    ],
    backToApp: "Quay lại ứng dụng chính",
    // Disaster Types
    disasterTypes: {
      All: "Tất cả",
      Flood: "Lũ lụt",
      Hurricane: "Bão",
      Earthquake: "Động đất",
      Wildfire: "Cháy rừng",
      Blizzard: "Bão tuyết",
      Tornado: "Lốc xoáy",
      Tsunami: "Sóng thần",
      Drought: "Hạn hán"
    },
    // Severity Levels
    severityLevels: {
      Low: "Thấp",
      Medium: "Trung bình",
      High: "Cao",
      Critical: "Nguy cấp"
    },
    // Categories
    categories: {
      hospital: "Bệnh viện",
      shelter: "Nơi trú ẩn",
      alert: "Cảnh báo",
      general: "Chung"
    }
  }
};
