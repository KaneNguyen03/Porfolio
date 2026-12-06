import type { StackLayer } from "../components/stack/types";
import type { Language } from "../contexts/LanguageContext";

export interface Strings {
	nav: {
		home: string;
		about: string;
		projects: string;
		experience: string;
		education: string;
		blog: string;
		contact: string;
	};
	common: {
		readMore: string;
		viewArchitecture: string;
		liveDemo: string;
		sourceCode: string;
		technologies: string;
		keyContributions: string;
		noDemo: string;
		all: string;
		opensInNewTab: string;
		openMenu: string;
		switchToDark: string;
		switchToLight: string;
		playVideo: (title: string) => string;
		close: string;
		menu: string;
		subject: string;
	};
	home: {
		selectedWork: string;
		selectedWorkSubtitle: string;
		viewAllProjects: string;
		fullExperienceTimeline: string;
		techStackTitle: string;
		techStackSubtitle: string;
		techStackClusters: { frontend: string; backend: string; infrastructure: string; architecture: string };
		technicalLabTitle: string;
		technicalLabSubtitle: string;
		noPostsWithTag: (tag: string) => string;
		credentialsEyebrow: string;
		credentialsTitle: string;
		credentialsSubtitle: string;
		viewAllCredentials: string;
		ctaEyebrow: string;
		ctaTitle: string;
		ctaBody: string;
		ctaPrimary: string;
		ctaSecondary: string;
		heroStatus: string;
		heroWhere: string;
		heroLead: string;
		heroSub: string;
		heroProof: Array<{ value: string; label: string }>;
		stackTitle: string;
		stackHint: string;
		stackHintStatic: string;
		stackLayers: Record<StackLayer, { label: string; tech: string; proof: string }>;
		sendRequest: string;
		pauseMotion: string;
		playMotion: string;
		motionTargetStack: string;
		impact: Array<{ value: string; label: string; source: string }>;
		shipEyebrow: string;
		shipTitle: string;
		shipSubtitle: string;
		shipSteps: Array<{ title: string; body: string }>;
		workEyebrow: string;
		builtWithAgents: string;
		playInBrowser: string;
		recordEyebrow: string;
		recordTitle: string;
		stackEyebrow: string;
		writingEyebrow: string;
		allPosts: string;
	};
	about: {
		eyebrow: string;
		title: string;
		sectionSkills: string;
		sectionAwards: string;
		statExperience: string;
		statStack: string;
		statBasedIn: string;
		statRole: string;
		roleValue: string;
		skillCategories: {
			languages: string;
			frontend: string;
			backend: string;
			databases: string;
			environment: string;
			tools: string;
			architecture: string;
		};
	};
	experience: {
		eyebrow: string;
		title: string;
		subtitle: string;
		clientsLabel: string;
		yearsCompaniesClients: (years: number | null, companies: number, clients: number) => string;
	};
	projects: {
		eyebrow: string;
		title: string;
		subtitle: string;
	};
	education: {
		eyebrow: string;
		title: string;
		subtitle: string;
		academicHeading: string;
		academicSubtitle: string;
		certificationsHeading: string;
		certificationsSubtitle: string;
		honorsHeading: string;
		honorsSubtitle: string;
		statDegrees: string;
		statCertifications: string;
		statHonors: string;
		verify: string;
		issuedBy: string;
		inProgress: string;
		certTypes: { certification: string; specialization: string; professional: string; course: string };
		featured: string;
	};
	contact: {
		eyebrow: string;
		title: string;
		subtitle: string;
		formName: string;
		formNamePlaceholder: string;
		formEmail: string;
		formMessage: string;
		formMessagePlaceholder: string;
		sendMessage: string;
		sending: string;
		contactInfoHeading: string;
		referencesHeading: string;
		emailLabel: string;
		phoneLabel: string;
		locationLabel: string;
		successMailto: string;
		successSent: string;
		error: string;
	};
	blog: {
		overview: string;
		architectureOverview: string;
		implementation: string;
		results: string;
		backToLab: string;
		postNotFound: string;
		postNotFoundBody: string;
		backToHome: string;
		allPosts: string;
	};
	footer: {
		getInTouch: string;
		quickLinks: string;
		connect: string;
		madeWith: string;
		and: string;
		allRightsReserved: string;
	};
	seo: {
		defaultDescription: string;
		pages: Record<
			"home" | "about" | "projects" | "experience" | "education" | "blog" | "contact",
			{ title: string; description: string }
		>;
	};
	notFound: {
		title: string;
		body: string;
	};
	architectureModal: {
		technologies: string;
		keyContributions: string;
		liveDemo: string;
		sourceCode: string;
	};
	heroSection: {
		awsBadge: string;
		viewProjects: string;
		downloadCv: string;
	};
}

export const strings: Record<Language, Strings> = {
	en: {
		nav: {
			home: "Home",
			about: "About",
			projects: "Projects",
			experience: "Experience",
			education: "Education",
			blog: "Blog",
			contact: "Contact",
		},
		common: {
			readMore: "Read more",
			viewArchitecture: "View Architecture",
			liveDemo: "Live Demo",
			sourceCode: "Source Code",
			technologies: "Technologies",
			keyContributions: "Key Contributions",
			noDemo: "No Demo",
			all: "All",
			opensInNewTab: "opens in a new tab",
			openMenu: "Open navigation menu",
			switchToDark: "Switch to dark theme",
			switchToLight: "Switch to light theme",
			playVideo: (title) => `Play video: ${title}`,
			close: "Close",
			menu: "Menu",
			subject: "Subject",
		},
		home: {
			selectedWork: "Selected Work",
			selectedWorkSubtitle: "The enterprise e-invoice platform I worked on at Bizzi, then three products I built with a team of coding agents.",
			viewAllProjects: "View All Projects",
			fullExperienceTimeline: "Full Experience Timeline",
			techStackTitle: "Tech Stack",
			techStackSubtitle: "Technologies I work with daily",
			techStackClusters: {
				frontend: "Frontend",
				backend: "Backend",
				infrastructure: "Infrastructure",
				architecture: "Architecture",
			},
			technicalLabTitle: "Technical Lab",
			technicalLabSubtitle: "Notes, deep dives, and architectural decisions",
			noPostsWithTag: (tag) => `No posts with tag #${tag}`,
			credentialsEyebrow: "Credentials",
			credentialsTitle: "Certifications",
			credentialsSubtitle: "AWS Certified Solutions Architect plus verified specializations from Coursera partner universities",
			viewAllCredentials: "View All Credentials",
			ctaEyebrow: "Open to senior fullstack roles",
			ctaTitle: "Let's build something that ships",
			ctaBody: "I'm available for senior fullstack roles, remote or in Ho Chi Minh City. If you're hiring or want to talk architecture, my inbox is open.",
			ctaPrimary: "Get in touch",
			ctaSecondary: "Email me",
			heroStatus: "Open to senior fullstack roles",
			heroWhere: "Ho Chi Minh City · Remote, GMT+7",
			heroLead:
				"I own product features end to end: React front ends, Node.js and GraphQL services, PostgreSQL pipelines on AWS. Three years of production fintech and SaaS, most recently on Bizzi's e-invoice platform.",
			heroSub: "AI-driven delivery: I brief coding agents, an independent reviewer agent checks every change, and CI gates the merge.",
			heroProof: [
				{ value: "45 → 5 min", label: "report exports on 1M+ rows, rebuilt with streaming" },
				{ value: "4M+", label: "e-invoices a month on the platform I maintained and scaled" },
				{ value: "AWS SAA", label: "Certified Solutions Architect – Associate" },
			],
			stackTitle: "Explore the stack",
			stackHint: "Drag to turn it. Pick a layer to see what I shipped there, or send a request through it.",
			stackHintStatic: "Pick a layer to see what I shipped there.",
			stackLayers: {
				interface: {
					label: "Interface",
					tech: "React · Next.js · Angular · TypeScript",
					proof: "Built the 3-Way Matching UI that AP teams at Bizzi use daily to catch invoice, PO and goods-receipt mismatches before payment.",
				},
				api: {
					label: "API",
					tech: "Node.js · NestJS · Fastify · GraphQL",
					proof: "Architected a unified GraphQL schema layer and webhook endpoints for Bizzi's multi-client integrations.",
				},
				data: {
					label: "Data",
					tech: "PostgreSQL · streaming · async jobs",
					proof: "Cut report exports on 1M+ record datasets from 45 minutes to 5 with database streaming and async chunked processing.",
				},
				cloud: {
					label: "Cloud",
					tech: "AWS · Docker · Cloudflare · CI/CD",
					proof: "AWS Certified Solutions Architect. Ran YOLO crack detection on AWS Lambda and Docker on EC2; Neon Arcade's online rooms run on Cloudflare Durable Objects.",
				},
			},
			sendRequest: "Send a request",
			pauseMotion: "Pause",
			playMotion: "Play",
			motionTargetStack: "the stack animation",
			impact: [
				{
					value: "45 → 5 min",
					label: "Report exports on 1M+ record datasets after I refactored the Report Service with database streaming and async chunked processing.",
					source: "Bizzi · Report Service",
				},
				{
					value: "4M+ / mo",
					label: "E-invoices through the AP platform I maintained and scaled for Masan Consumer, WinMart, GS25 and KingFoodMart.",
					source: "Bizzi · B-eInvoice",
				},
				{
					value: "< 50 ms",
					label: "Interaction latency in the React 18 + Canvas annotation workspace I built for high-resolution blueprints.",
					source: "Axpara · Project Claritas",
				},
				{
					value: "+30%",
					label: "On-site engineer productivity once the manual defect-cataloguing bottleneck was gone.",
					source: "Axpara · Project Claritas",
				},
			],
			shipEyebrow: "How I work",
			shipTitle: "AI-driven delivery",
			shipSubtitle: "Every change goes around the same loop. Moon Rabbit Tea Garden and Neon Arcade were both built this way.",
			shipSteps: [
				{ title: "Brief", body: "I write the brief and its acceptance checks, one issue at a time." },
				{ title: "Build", body: "Each issue goes to a builder agent with the written brief. The builders run on different models." },
				{ title: "Review", body: "A separate Claude Opus agent reviews the pull request on its own checkout and posts a pass or fail with evidence." },
				{ title: "Gate", body: "Checks gate the merge. On Neon Arcade that is one check command: lint, a security scan, tests, a release build and a headless-browser check at four screen sizes." },
			],
			workEyebrow: "Selected work",
			builtWithAgents: "Built with coding agents",
			playInBrowser: "Play in browser",
			recordEyebrow: "Production record",
			recordTitle: "Three years of production systems",
			stackEyebrow: "Stack",
			writingEyebrow: "Writing",
			allPosts: "All posts",
		},
		about: {
			eyebrow: "Profile",
			title: "About Me",
			sectionSkills: "Professional Skills",
			sectionAwards: "Awards & Recognition",
			statExperience: "Experience",
			statStack: "Stack",
			statBasedIn: "Based in",
			statRole: "Role",
			roleValue: "Senior Fullstack, AI-driven",
			skillCategories: {
				languages: "Languages",
				frontend: "Frontend",
				backend: "Backend",
				databases: "Databases",
				environment: "Environment",
				tools: "Tools",
				architecture: "Architecture",
			},
		},
		experience: {
			eyebrow: "Career",
			title: "Experience",
			subtitle: "Professional journey and technical impact.",
			clientsLabel: "Clients:",
			yearsCompaniesClients: (years, companies, clients) =>
				`${years}+ years · ${companies} companies · ${clients} enterprise clients`,
		},
		projects: {
			eyebrow: "Portfolio",
			title: "Projects",
			subtitle: "A selection of my work across full-stack and backend development.",
		},
		education: {
			eyebrow: "Learning",
			title: "Education & Credentials",
			subtitle: "Formal degrees, verified certifications and academic honors.",
			academicHeading: "Academic",
			academicSubtitle: "Degrees and ongoing postgraduate study",
			certificationsHeading: "Certifications",
			certificationsSubtitle: "Industry certification and Coursera specializations, each verifiable via its credential link",
			honorsHeading: "Honors & Awards",
			honorsSubtitle: "Academic recognition and competitions",
			statDegrees: "Degrees",
			statCertifications: "Certifications",
			statHonors: "Honors",
			verify: "Verify credential",
			issuedBy: "Issued by",
			inProgress: "In progress",
			certTypes: {
				certification: "Industry Certification",
				specialization: "Specialization",
				professional: "Professional Certificate",
				course: "Course",
			},
			featured: "Featured",
		},
		contact: {
			eyebrow: "Contact",
			title: "Get in Touch",
			subtitle: "Let's connect and build something great.",
			formName: "Name",
			formNamePlaceholder: "Your Name",
			formEmail: "Email",
			formMessage: "Message",
			formMessagePlaceholder: "How can I help you?",
			sendMessage: "Send Message",
			sending: "Sending...",
			contactInfoHeading: "Contact Information",
			referencesHeading: "References",
			emailLabel: "Email",
			phoneLabel: "Phone",
			locationLabel: "Location",
			successMailto: "Email client opened!",
			successSent: "Message sent!",
			error: "Failed to send.",
		},
		blog: {
			overview: "Overview",
			architectureOverview: "System Architecture Overview",
			implementation: "Implementation",
			results: "Results",
			backToLab: "Back to Technical Lab",
			postNotFound: "Post not found",
			postNotFoundBody: "The post you're looking for doesn't exist or has been removed.",
			backToHome: "Back to Home",
			allPosts: "All Posts",
		},
		footer: {
			getInTouch: "Get In Touch",
			quickLinks: "Quick Links",
			connect: "Connect",
			madeWith: "Made with",
			and: "and React",
			allRightsReserved: "All rights reserved.",
		},
		seo: {
			defaultDescription:
				"Kha (Kane) Nguyen — Senior Fullstack Engineer, AI-driven, and AWS Certified Solutions Architect in Ho Chi Minh City. Three years of production fintech and SaaS with React, Node.js, GraphQL and PostgreSQL.",
			pages: {
				home: {
					title: "Home",
					description:
						"Kha (Kane) Nguyen — Senior Fullstack Engineer, AI-driven, in Ho Chi Minh City and remote. Production fintech and SaaS, AWS Certified Solutions Architect. Projects, experience, stack and writing.",
				},
				about: {
					title: "About",
					description:
						"About Kha (Kane) Nguyen: 3 years building fintech and SaaS products with Node.js, NestJS, GraphQL, React and AWS. Skills, awards and how I work.",
				},
				projects: {
					title: "Projects",
					description:
						"Fullstack and backend projects by Kha (Kane) Nguyen — enterprise e-invoicing at scale, games built with a team of coding agents, real-time messaging, IAP payments, AI crack detection and more.",
				},
				experience: {
					title: "Experience",
					description:
						"Professional experience of Kha (Kane) Nguyen — Software Engineer at Bizzi, Cigro, FSoft and Axpara. Node.js, React, AWS and AP automation.",
				},
				education: {
					title: "Education & Certifications",
					description:
						"Academic background and verified credentials of Kha (Kane) Nguyen — B.S. Software Engineering (Honors) at FPT University, MSE at FSB, AWS Solutions Architect Associate and Coursera specializations.",
				},
				blog: {
					title: "Blog",
					description: "Notes, deep dives and architectural decisions from Kha (Kane) Nguyen.",
				},
				contact: {
					title: "Contact",
					description:
						"Contact Kha (Kane) Nguyen for software engineering opportunities, collaboration or freelance projects in Ho Chi Minh City and remote.",
				},
			},
		},
		notFound: {
			title: "Page not found",
			body: "The page you're looking for doesn't exist or has moved.",
		},
		architectureModal: {
			technologies: "Technologies",
			keyContributions: "Key Contributions",
			liveDemo: "Live Demo",
			sourceCode: "Source Code",
		},
		heroSection: {
			awsBadge: "AWS Certified Solutions Architect",
			viewProjects: "View Projects",
			downloadCv: "Download CV",
		},
	},
	vi: {
		nav: {
			home: "Trang chủ",
			about: "Giới thiệu",
			projects: "Dự án",
			experience: "Kinh nghiệm",
			education: "Học vấn",
			blog: "Blog",
			contact: "Liên hệ",
		},
		common: {
			readMore: "Đọc thêm",
			viewArchitecture: "Xem kiến trúc",
			liveDemo: "Bản demo",
			sourceCode: "Mã nguồn",
			technologies: "Công nghệ",
			keyContributions: "Đóng góp chính",
			noDemo: "Không có demo",
			all: "Tất cả",
			opensInNewTab: "mở trong tab mới",
			openMenu: "Mở menu điều hướng",
			switchToDark: "Chuyển sang giao diện tối",
			switchToLight: "Chuyển sang giao diện sáng",
			playVideo: (title) => `Phát video: ${title}`,
			close: "Đóng",
			menu: "Menu",
			subject: "Tiêu đề",
		},
		home: {
			selectedWork: "Công Việc Tiêu Biểu",
			selectedWorkSubtitle: "Nền tảng hóa đơn điện tử doanh nghiệp tôi từng làm ở Bizzi, và ba sản phẩm tôi làm cùng một đội coding agent.",
			viewAllProjects: "Xem Tất Cả Dự Án",
			fullExperienceTimeline: "Xem Toàn Bộ Kinh Nghiệm",
			techStackTitle: "Công Nghệ Sử Dụng",
			techStackSubtitle: "Công nghệ tôi làm việc hằng ngày",
			techStackClusters: {
				frontend: "Frontend",
				backend: "Backend",
				infrastructure: "Hạ tầng",
				architecture: "Kiến trúc",
			},
			technicalLabTitle: "Technical Lab",
			technicalLabSubtitle: "Ghi chú, phân tích chuyên sâu và các quyết định kiến trúc",
			noPostsWithTag: (tag) => `Không có bài viết nào với thẻ #${tag}`,
			credentialsEyebrow: "Chứng Nhận",
			credentialsTitle: "Chứng Chỉ",
			credentialsSubtitle: "AWS Certified Solutions Architect cùng các specialization đã xác thực từ các đại học đối tác Coursera",
			viewAllCredentials: "Xem Tất Cả Chứng Chỉ",
			ctaEyebrow: "Sẵn sàng cho vị trí senior fullstack",
			ctaTitle: "Cùng xây dựng sản phẩm thực sự ra mắt",
			ctaBody: "Tôi đang mở cho các vị trí senior fullstack, remote hoặc tại TP. Hồ Chí Minh. Nếu bạn đang tuyển dụng hoặc muốn trao đổi về kiến trúc, hãy liên hệ.",
			ctaPrimary: "Liên hệ ngay",
			ctaSecondary: "Gửi email",
			heroStatus: "Sẵn sàng cho vị trí senior fullstack",
			heroWhere: "TP. Hồ Chí Minh · Remote, GMT+7",
			heroLead:
				"Tôi phụ trách tính năng từ đầu đến cuối: frontend React, service Node.js và GraphQL, pipeline dữ liệu PostgreSQL trên AWS. Ba năm làm fintech và SaaS trên production, gần nhất là nền tảng hóa đơn điện tử của Bizzi.",
			heroSub: "Làm việc theo hướng AI: tôi giao brief cho các coding agent, một agent review độc lập kiểm tra từng thay đổi, và CI chặn merge cho đến khi mọi kiểm tra đều qua.",
			heroProof: [
				{ value: "45 → 5 phút", label: "xuất báo cáo trên 1M+ dòng, làm lại bằng streaming" },
				{ value: "4M+", label: "hóa đơn điện tử mỗi tháng trên nền tảng tôi bảo trì và mở rộng" },
				{ value: "AWS SAA", label: "Certified Solutions Architect – Associate" },
			],
			stackTitle: "Khám phá stack",
			stackHint: "Kéo để xoay. Chọn một tầng để xem tôi đã làm gì ở đó, hoặc gửi một request đi qua stack.",
			stackHintStatic: "Chọn một tầng để xem tôi đã làm gì ở đó.",
			stackLayers: {
				interface: {
					label: "Giao diện",
					tech: "React · Next.js · Angular · TypeScript",
					proof: "Xây dựng giao diện 3-Way Matching mà đội AP ở Bizzi dùng hằng ngày để phát hiện sai lệch giữa hóa đơn, PO và phiếu nhập kho trước khi thanh toán.",
				},
				api: {
					label: "API",
					tech: "Node.js · NestJS · Fastify · GraphQL",
					proof: "Thiết kế lớp schema GraphQL hợp nhất và các webhook endpoint cho tích hợp đa khách hàng ở Bizzi.",
				},
				data: {
					label: "Dữ liệu",
					tech: "PostgreSQL · streaming · async job",
					proof: "Rút thời gian xuất báo cáo trên tập dữ liệu 1M+ bản ghi từ 45 phút xuống 5 phút bằng database streaming và xử lý chunk bất đồng bộ.",
				},
				cloud: {
					label: "Cloud",
					tech: "AWS · Docker · Cloudflare · CI/CD",
					proof: "AWS Certified Solutions Architect. Chạy nhận diện vết nứt YOLO trên AWS Lambda và Docker trên EC2; phòng chơi online của Neon Arcade chạy trên Cloudflare Durable Objects.",
				},
			},
			sendRequest: "Gửi một request",
			pauseMotion: "Tạm dừng",
			playMotion: "Chạy tiếp",
			motionTargetStack: "chuyển động của stack",
			impact: [
				{
					value: "45 → 5 phút",
					label: "Thời gian xuất báo cáo trên tập dữ liệu 1M+ bản ghi sau khi tôi refactor Report Service bằng database streaming và xử lý chunk bất đồng bộ.",
					source: "Bizzi · Report Service",
				},
				{
					value: "4M+ / tháng",
					label: "Hóa đơn điện tử đi qua nền tảng AP tôi bảo trì và mở rộng cho Masan Consumer, WinMart, GS25 và KingFoodMart.",
					source: "Bizzi · B-eInvoice",
				},
				{
					value: "< 50 ms",
					label: "Độ trễ tương tác của workspace chú thích React 18 + Canvas tôi xây cho bản vẽ độ phân giải cao.",
					source: "Axpara · Project Claritas",
				},
				{
					value: "+30%",
					label: "Năng suất kỹ sư hiện trường sau khi bỏ được khâu lập danh mục lỗi thủ công.",
					source: "Axpara · Project Claritas",
				},
			],
			shipEyebrow: "Cách tôi làm việc",
			shipTitle: "Làm sản phẩm theo hướng AI",
			shipSubtitle: "Mọi thay đổi đều đi qua cùng một vòng lặp. Moon Rabbit Tea Garden và Neon Arcade đều được làm theo cách này.",
			shipSteps: [
				{ title: "Brief", body: "Tôi viết brief và tiêu chí nghiệm thu cho từng issue." },
				{ title: "Build", body: "Mỗi issue được giao cho một agent builder kèm brief viết sẵn. Các agent builder chạy trên nhiều model khác nhau." },
				{ title: "Review", body: "Một agent Claude Opus khác review pull request trên một bản checkout riêng, rồi ghi kết quả đạt hay không đạt kèm bằng chứng." },
				{ title: "Cổng CI", body: "Cổng CI chặn merge cho đến khi mọi bước kiểm tra đều qua. Với Neon Arcade, đó là một lệnh kiểm tra duy nhất gồm lint, quét bảo mật, test, build release và kiểm tra bằng trình duyệt headless ở bốn kích thước màn hình." },
			],
			workEyebrow: "Dự án tiêu biểu",
			builtWithAgents: "Làm cùng đội coding agent",
			playInBrowser: "Chơi trên trình duyệt",
			recordEyebrow: "Kết quả trên production",
			recordTitle: "Ba năm làm hệ thống production",
			stackEyebrow: "Công nghệ",
			writingEyebrow: "Bài viết",
			allPosts: "Tất cả bài viết",
		},
		about: {
			eyebrow: "Hồ Sơ",
			title: "Về Tôi",
			sectionSkills: "Kỹ Năng Chuyên Môn",
			sectionAwards: "Giải Thưởng & Ghi Nhận",
			statExperience: "Kinh nghiệm",
			statStack: "Công nghệ",
			statBasedIn: "Nơi làm việc",
			statRole: "Vai trò",
			roleValue: "Senior Fullstack, AI-driven",
			skillCategories: {
				languages: "Ngôn ngữ",
				frontend: "Frontend",
				backend: "Backend",
				databases: "Cơ sở dữ liệu",
				environment: "Môi trường",
				tools: "Công cụ",
				architecture: "Kiến trúc",
			},
		},
		experience: {
			eyebrow: "Sự Nghiệp",
			title: "Kinh Nghiệm",
			subtitle: "Hành trình sự nghiệp và tác động kỹ thuật.",
			clientsLabel: "Khách hàng:",
			yearsCompaniesClients: (years, companies, clients) =>
				`${years}+ năm · ${companies} công ty · ${clients} khách hàng doanh nghiệp`,
		},
		projects: {
			eyebrow: "Portfolio",
			title: "Dự Án",
			subtitle: "Tuyển chọn các dự án full-stack và backend tôi đã thực hiện.",
		},
		education: {
			eyebrow: "Học Tập",
			title: "Học Vấn & Chứng Chỉ",
			subtitle: "Bằng cấp chính quy, chứng chỉ đã xác thực và thành tích học tập.",
			academicHeading: "Học Thuật",
			academicSubtitle: "Bằng cấp và chương trình sau đại học đang theo học",
			certificationsHeading: "Chứng Chỉ",
			certificationsSubtitle: "Chứng chỉ ngành và các specialization Coursera, mỗi chứng chỉ đều có link xác thực",
			honorsHeading: "Thành Tích & Giải Thưởng",
			honorsSubtitle: "Ghi nhận học tập và các cuộc thi",
			statDegrees: "Bằng cấp",
			statCertifications: "Chứng chỉ",
			statHonors: "Thành tích",
			verify: "Xác thực chứng chỉ",
			issuedBy: "Cấp bởi",
			inProgress: "Đang theo học",
			certTypes: {
				certification: "Chứng chỉ Ngành",
				specialization: "Specialization",
				professional: "Chứng chỉ Chuyên nghiệp",
				course: "Khóa học",
			},
			featured: "Nổi bật",
		},
		contact: {
			eyebrow: "Liên Hệ",
			title: "Liên Hệ",
			subtitle: "Hãy kết nối và cùng xây dựng điều gì đó tuyệt vời.",
			formName: "Họ tên",
			formNamePlaceholder: "Họ và tên của bạn",
			formEmail: "Email",
			formMessage: "Lời nhắn",
			formMessagePlaceholder: "Tôi có thể giúp gì cho bạn?",
			sendMessage: "Gửi lời nhắn",
			sending: "Đang gửi...",
			contactInfoHeading: "Thông Tin Liên Hệ",
			referencesHeading: "Người Tham Chiếu",
			emailLabel: "Email",
			phoneLabel: "Điện thoại",
			locationLabel: "Địa điểm",
			successMailto: "Đã mở ứng dụng email!",
			successSent: "Đã gửi lời nhắn!",
			error: "Gửi thất bại.",
		},
		blog: {
			overview: "Tổng Quan",
			architectureOverview: "Tổng Quan Kiến Trúc Hệ Thống",
			implementation: "Triển Khai",
			results: "Kết Quả",
			backToLab: "Quay lại Technical Lab",
			postNotFound: "Không tìm thấy bài viết",
			postNotFoundBody: "Bài viết bạn tìm không tồn tại hoặc đã bị gỡ bỏ.",
			backToHome: "Về trang chủ",
			allPosts: "Tất Cả Bài Viết",
		},
		footer: {
			getInTouch: "Liên Hệ",
			quickLinks: "Liên Kết Nhanh",
			connect: "Kết Nối",
			madeWith: "Được tạo với",
			and: "và React",
			allRightsReserved: "Đã đăng ký bản quyền.",
		},
		seo: {
			defaultDescription:
				"Kha (Kane) Nguyen — Senior Fullstack Engineer (AI-driven), AWS Certified Solutions Architect tại TP. Hồ Chí Minh. Ba năm làm fintech và SaaS trên production với React, Node.js, GraphQL và PostgreSQL.",
			pages: {
				home: {
					title: "Trang chủ",
					description:
						"Kha (Kane) Nguyen — Senior Fullstack Engineer (AI-driven) tại TP. Hồ Chí Minh và remote. Fintech và SaaS trên production, AWS Certified Solutions Architect. Dự án, kinh nghiệm, công nghệ và bài viết.",
				},
				about: {
					title: "Giới thiệu",
					description:
						"Về Kha (Kane) Nguyen: 3 năm xây dựng sản phẩm fintech và SaaS với Node.js, NestJS, GraphQL, React và AWS. Kỹ năng, giải thưởng và cách làm việc.",
				},
				projects: {
					title: "Dự án",
					description:
						"Các dự án fullstack và backend của Kha (Kane) Nguyen — hóa đơn điện tử doanh nghiệp quy mô lớn, game làm cùng một đội coding agent, nhắn tin thời gian thực, thanh toán IAP, nhận diện vết nứt bằng AI.",
				},
				experience: {
					title: "Kinh nghiệm",
					description:
						"Kinh nghiệm làm việc của Kha (Kane) Nguyen — Kỹ sư Phần mềm tại Bizzi, Cigro, FSoft và Axpara. Node.js, React, AWS và tự động hóa AP.",
				},
				education: {
					title: "Học vấn & Chứng chỉ",
					description:
						"Học vấn và chứng chỉ đã xác thực của Kha (Kane) Nguyen — Cử nhân Kỹ thuật Phần mềm (loại Giỏi) Đại học FPT, Thạc sĩ tại FSB, AWS Solutions Architect Associate và các specialization Coursera.",
				},
				blog: {
					title: "Blog",
					description: "Ghi chú, phân tích chuyên sâu và các quyết định kiến trúc của Kha (Kane) Nguyen.",
				},
				contact: {
					title: "Liên hệ",
					description:
						"Liên hệ Kha (Kane) Nguyen cho cơ hội kỹ sư phần mềm, hợp tác hoặc dự án freelance tại TP. Hồ Chí Minh và remote.",
				},
			},
		},
		notFound: {
			title: "Không tìm thấy trang",
			body: "Trang bạn tìm không tồn tại hoặc đã được chuyển đi.",
		},
		architectureModal: {
			technologies: "Công nghệ",
			keyContributions: "Đóng góp chính",
			liveDemo: "Bản demo",
			sourceCode: "Mã nguồn",
		},
		heroSection: {
			awsBadge: "AWS Certified Solutions Architect",
			viewProjects: "Xem Dự Án",
			downloadCv: "Tải CV",
		},
	},
};
