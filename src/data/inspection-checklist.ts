// Complete 170-Point Inspection System based on KVD Bil
// Organized into 5 main categories with subcategories

export type InspectionStatus = 'pass' | 'warning' | 'fail' | 'not_tested';

export interface InspectionItem {
    id: string;
    nameEn: string;
    nameAr: string;
    category: string;
    subcategory: string;
}

export interface InspectionResult {
    itemId: string;
    status: InspectionStatus;
    notes: string;
    photoUrl?: string;
}

export interface TireMeasurement {
    position: 'front_left' | 'front_right' | 'rear_left' | 'rear_right';
    depth: number; // in mm
    brand?: string;
    size?: string;
    condition: 'good' | 'warning' | 'replace';
}

export interface MileageInterval {
    min: number;
    max: number | null;
    labelEn: string;
    labelAr: string;
    normalWearEn: string;
    normalWearAr: string;
}

// Mileage intervals for normal wear assessment (in Swedish "mil" = 10 km)
export const MILEAGE_INTERVALS: MileageInterval[] = [
    {
        min: 0,
        max: 4000,
        labelEn: '0–4,000 mil',
        labelAr: '0-4,000 ميل',
        normalWearEn: 'Minor stone chips on hood/front, light scratches on rims, minimal interior wear',
        normalWearAr: 'رقاقات حجرية طفيفة على غطاء المحرك/الجزء الأمامي، خدوش خفيفة على الجنوط، تآكل داخلي ضئيل'
    },
    {
        min: 4000,
        max: 8000,
        labelEn: '4,000–8,000 mil',
        labelAr: '4,000-8,000 ميل',
        normalWearEn: 'More stone chips, visible scratches, possible minor dents, seat wear beginning',
        normalWearAr: 'المزيد من الرقاقات الحجرية، خدوش مرئية، احتمال وجود انبعاجات طفيفة، بداية تآكل المقاعد'
    },
    {
        min: 8000,
        max: 14000,
        labelEn: '8,000–14,000 mil',
        labelAr: '8,000-14,000 ميل',
        normalWearEn: 'Multiple paint marks, deeper scratches, light surface rust, noticeable interior wear',
        normalWearAr: 'علامات طلاء متعددة، خدوش أعمق، صدأ سطحي خفيف، تآكل داخلي ملحوظ'
    },
    {
        min: 14000,
        max: null,
        labelEn: '14,000+ mil',
        labelAr: '14,000+ ميل',
        normalWearEn: 'Heavy exterior wear, rust spots possible, significant interior wear, mechanical wear expected',
        normalWearAr: 'تآكل خارجي كثيف، احتمال وجود بقع صدأ، تآكل داخلي كبير، تآكل ميكانيكي متوقع'
    }
];

// Get mileage interval for a given mileage
export function getMileageInterval(mileage: number): MileageInterval {
    for (const interval of MILEAGE_INTERVALS) {
        if (interval.max === null && mileage >= interval.min) {
            return interval;
        }
        if (interval.max !== null && mileage >= interval.min && mileage < interval.max) {
            return interval;
        }
    }
    return MILEAGE_INTERVALS[MILEAGE_INTERVALS.length - 1];
}

// Tire depth thresholds (in mm)
export const TIRE_DEPTH_THRESHOLDS = {
    good: 4, // 4mm+ is good (green)
    warning: 3, // 3mm is warning (yellow)
    // Below 3mm is replace (red)
};

export function getTireCondition(depth: number): 'good' | 'warning' | 'replace' {
    if (depth >= TIRE_DEPTH_THRESHOLDS.good) return 'good';
    if (depth >= TIRE_DEPTH_THRESHOLDS.warning) return 'warning';
    return 'replace';
}

// Inspection Categories
export interface InspectionCategory {
    id: string;
    nameEn: string;
    nameAr: string;
    icon: string;
    items: InspectionItem[];
}

export const INSPECTION_CATEGORIES: InspectionCategory[] = [
    {
        id: 'engine_gearbox',
        nameEn: 'Engine & Gearbox',
        nameAr: 'المحرك وناقل الحركة',
        icon: 'Engine',
        items: [
            { id: 'eg_01', nameEn: 'Engine start and idle', nameAr: 'تشغيل المحرك والتباطؤ', category: 'engine_gearbox', subcategory: 'engine' },
            { id: 'eg_02', nameEn: 'Engine oil level', nameAr: 'مستوى زيت المحرك', category: 'engine_gearbox', subcategory: 'engine' },
            { id: 'eg_03', nameEn: 'Engine oil condition', nameAr: 'حالة زيت المحرك', category: 'engine_gearbox', subcategory: 'engine' },
            { id: 'eg_04', nameEn: 'Coolant level', nameAr: 'مستوى سائل التبريد', category: 'engine_gearbox', subcategory: 'engine' },
            { id: 'eg_05', nameEn: 'Coolant condition', nameAr: 'حالة سائل التبريد', category: 'engine_gearbox', subcategory: 'engine' },
            { id: 'eg_06', nameEn: 'Engine noise', nameAr: 'ضوضاء المحرك', category: 'engine_gearbox', subcategory: 'engine' },
            { id: 'eg_07', nameEn: 'Exhaust smoke', nameAr: 'دخان العادم', category: 'engine_gearbox', subcategory: 'engine' },
            { id: 'eg_08', nameEn: 'Oil leaks', nameAr: 'تسرب الزيت', category: 'engine_gearbox', subcategory: 'engine' },
            { id: 'eg_09', nameEn: 'Coolant leaks', nameAr: 'تسرب سائل التبريد', category: 'engine_gearbox', subcategory: 'engine' },
            { id: 'eg_10', nameEn: 'Drive belts condition', nameAr: 'حالة أحزمة القيادة', category: 'engine_gearbox', subcategory: 'engine' },
            { id: 'eg_11', nameEn: 'Turbo/Supercharger function', nameAr: 'وظيفة التوربو/الشاحن الفائق', category: 'engine_gearbox', subcategory: 'engine' },
            { id: 'eg_12', nameEn: 'Transmission fluid level', nameAr: 'مستوى سائل ناقل الحركة', category: 'engine_gearbox', subcategory: 'gearbox' },
            { id: 'eg_13', nameEn: 'Gear shifting (manual)', nameAr: 'تبديل التروس (يدوي)', category: 'engine_gearbox', subcategory: 'gearbox' },
            { id: 'eg_14', nameEn: 'Gear shifting (automatic)', nameAr: 'تبديل التروس (أوتوماتيكي)', category: 'engine_gearbox', subcategory: 'gearbox' },
            { id: 'eg_15', nameEn: 'Clutch operation', nameAr: 'تشغيل القابض', category: 'engine_gearbox', subcategory: 'gearbox' },
            { id: 'eg_16', nameEn: 'Reverse gear', nameAr: 'الترس الخلفي', category: 'engine_gearbox', subcategory: 'gearbox' },
            { id: 'eg_17', nameEn: 'Transmission noise', nameAr: 'ضوضاء ناقل الحركة', category: 'engine_gearbox', subcategory: 'gearbox' },
            { id: 'eg_18', nameEn: 'Driveshaft/axles', nameAr: 'عمود القيادة/المحاور', category: 'engine_gearbox', subcategory: 'drivetrain' },
            { id: 'eg_19', nameEn: '4WD/AWD system', nameAr: 'نظام الدفع الرباعي', category: 'engine_gearbox', subcategory: 'drivetrain' },
            { id: 'eg_20', nameEn: 'Differential operation', nameAr: 'تشغيل التفاضلية', category: 'engine_gearbox', subcategory: 'drivetrain' },
        ]
    },
    {
        id: 'brakes',
        nameEn: 'Brakes',
        nameAr: 'الفرامل',
        icon: 'Disc',
        items: [
            { id: 'br_01', nameEn: 'Front brake pads wear', nameAr: 'تآكل تيل الفرامل الأمامية', category: 'brakes', subcategory: 'pads' },
            { id: 'br_02', nameEn: 'Rear brake pads wear', nameAr: 'تآكل تيل الفرامل الخلفية', category: 'brakes', subcategory: 'pads' },
            { id: 'br_03', nameEn: 'Front brake discs condition', nameAr: 'حالة أقراص الفرامل الأمامية', category: 'brakes', subcategory: 'discs' },
            { id: 'br_04', nameEn: 'Rear brake discs condition', nameAr: 'حالة أقراص الفرامل الخلفية', category: 'brakes', subcategory: 'discs' },
            { id: 'br_05', nameEn: 'Brake fluid level', nameAr: 'مستوى سائل الفرامل', category: 'brakes', subcategory: 'fluid' },
            { id: 'br_06', nameEn: 'Brake fluid condition', nameAr: 'حالة سائل الفرامل', category: 'brakes', subcategory: 'fluid' },
            { id: 'br_07', nameEn: 'Brake pedal feel', nameAr: 'شعور دواسة الفرامل', category: 'brakes', subcategory: 'performance' },
            { id: 'br_08', nameEn: 'Braking performance', nameAr: 'أداء الفرامل', category: 'brakes', subcategory: 'performance' },
            { id: 'br_09', nameEn: 'ABS function', nameAr: 'وظيفة ABS', category: 'brakes', subcategory: 'electronics' },
            { id: 'br_10', nameEn: 'Parking brake', nameAr: 'فرامل الانتظار', category: 'brakes', subcategory: 'parking' },
            { id: 'br_11', nameEn: 'Electronic parking brake', nameAr: 'فرامل الانتظار الإلكترونية', category: 'brakes', subcategory: 'parking' },
            { id: 'br_12', nameEn: 'Brake lines/hoses', nameAr: 'خطوط/خراطيم الفرامل', category: 'brakes', subcategory: 'lines' },
        ]
    },
    {
        id: 'tech_equipment',
        nameEn: 'Technology & Equipment',
        nameAr: 'التقنية والمعدات',
        icon: 'Settings',
        items: [
            // Lights
            { id: 'te_01', nameEn: 'Headlights (low beam)', nameAr: 'المصابيح الأمامية (شعاع منخفض)', category: 'tech_equipment', subcategory: 'lights' },
            { id: 'te_02', nameEn: 'Headlights (high beam)', nameAr: 'المصابيح الأمامية (شعاع عالي)', category: 'tech_equipment', subcategory: 'lights' },
            { id: 'te_03', nameEn: 'Fog lights', nameAr: 'مصابيح الضباب', category: 'tech_equipment', subcategory: 'lights' },
            { id: 'te_04', nameEn: 'Turn signals', nameAr: 'إشارات الانعطاف', category: 'tech_equipment', subcategory: 'lights' },
            { id: 'te_05', nameEn: 'Brake lights', nameAr: 'أضواء الفرامل', category: 'tech_equipment', subcategory: 'lights' },
            { id: 'te_06', nameEn: 'Reverse lights', nameAr: 'أضواء الرجوع للخلف', category: 'tech_equipment', subcategory: 'lights' },
            { id: 'te_07', nameEn: 'Interior lights', nameAr: 'الإضاءة الداخلية', category: 'tech_equipment', subcategory: 'lights' },
            { id: 'te_08', nameEn: 'Dashboard lights', nameAr: 'أضواء لوحة القيادة', category: 'tech_equipment', subcategory: 'lights' },
            // Climate
            { id: 'te_09', nameEn: 'Air conditioning', nameAr: 'تكييف الهواء', category: 'tech_equipment', subcategory: 'climate' },
            { id: 'te_10', nameEn: 'Heating system', nameAr: 'نظام التدفئة', category: 'tech_equipment', subcategory: 'climate' },
            { id: 'te_11', nameEn: 'Climate control display', nameAr: 'شاشة التحكم بالمناخ', category: 'tech_equipment', subcategory: 'climate' },
            { id: 'te_12', nameEn: 'Rear AC (if equipped)', nameAr: 'تكييف خلفي (إن وجد)', category: 'tech_equipment', subcategory: 'climate' },
            { id: 'te_13', nameEn: 'Heated seats', nameAr: 'مقاعد مدفأة', category: 'tech_equipment', subcategory: 'climate' },
            { id: 'te_14', nameEn: 'Ventilated seats', nameAr: 'مقاعد مهواة', category: 'tech_equipment', subcategory: 'climate' },
            { id: 'te_15', nameEn: 'Heated steering wheel', nameAr: 'عجلة قيادة مدفأة', category: 'tech_equipment', subcategory: 'climate' },
            // Infotainment
            { id: 'te_16', nameEn: 'Infotainment screen', nameAr: 'شاشة المعلومات والترفيه', category: 'tech_equipment', subcategory: 'infotainment' },
            { id: 'te_17', nameEn: 'Navigation system', nameAr: 'نظام الملاحة', category: 'tech_equipment', subcategory: 'infotainment' },
            { id: 'te_18', nameEn: 'Radio/Audio', nameAr: 'الراديو/الصوت', category: 'tech_equipment', subcategory: 'infotainment' },
            { id: 'te_19', nameEn: 'Bluetooth connectivity', nameAr: 'اتصال البلوتوث', category: 'tech_equipment', subcategory: 'infotainment' },
            { id: 'te_20', nameEn: 'USB/AUX ports', nameAr: 'منافذ USB/AUX', category: 'tech_equipment', subcategory: 'infotainment' },
            { id: 'te_21', nameEn: 'Speakers', nameAr: 'مكبرات الصوت', category: 'tech_equipment', subcategory: 'infotainment' },
            { id: 'te_22', nameEn: 'Digital instrument cluster', nameAr: 'لوحة العدادات الرقمية', category: 'tech_equipment', subcategory: 'infotainment' },
            // Windows & mirrors
            { id: 'te_23', nameEn: 'Power windows (all)', nameAr: 'النوافذ الكهربائية (الكل)', category: 'tech_equipment', subcategory: 'windows' },
            { id: 'te_24', nameEn: 'Power mirrors', nameAr: 'المرايا الكهربائية', category: 'tech_equipment', subcategory: 'windows' },
            { id: 'te_25', nameEn: 'Heated mirrors', nameAr: 'مرايا مدفأة', category: 'tech_equipment', subcategory: 'windows' },
            { id: 'te_26', nameEn: 'Auto-dimming mirrors', nameAr: 'مرايا تعتيم تلقائي', category: 'tech_equipment', subcategory: 'windows' },
            { id: 'te_27', nameEn: 'Sunroof/moonroof', nameAr: 'فتحة سقف', category: 'tech_equipment', subcategory: 'windows' },
            { id: 'te_28', nameEn: 'Windshield wipers', nameAr: 'مساحات الزجاج الأمامي', category: 'tech_equipment', subcategory: 'windows' },
            { id: 'te_29', nameEn: 'Rear wiper', nameAr: 'مساحة خلفية', category: 'tech_equipment', subcategory: 'windows' },
            { id: 'te_30', nameEn: 'Washer fluid system', nameAr: 'نظام سائل الغسيل', category: 'tech_equipment', subcategory: 'windows' },
            // Safety systems
            { id: 'te_31', nameEn: 'Airbag warning light', nameAr: 'ضوء تحذير الوسادة الهوائية', category: 'tech_equipment', subcategory: 'safety' },
            { id: 'te_32', nameEn: 'Seatbelt warning', nameAr: 'تحذير حزام الأمان', category: 'tech_equipment', subcategory: 'safety' },
            { id: 'te_33', nameEn: 'Parking sensors', nameAr: 'حساسات ركن السيارة', category: 'tech_equipment', subcategory: 'safety' },
            { id: 'te_34', nameEn: 'Backup camera', nameAr: 'كاميرا الرجوع للخلف', category: 'tech_equipment', subcategory: 'safety' },
            { id: 'te_35', nameEn: '360° camera', nameAr: 'كاميرا 360 درجة', category: 'tech_equipment', subcategory: 'safety' },
            { id: 'te_36', nameEn: 'Blind spot monitoring', nameAr: 'مراقبة النقطة العمياء', category: 'tech_equipment', subcategory: 'safety' },
            { id: 'te_37', nameEn: 'Lane departure warning', nameAr: 'تحذير مغادرة المسار', category: 'tech_equipment', subcategory: 'safety' },
            { id: 'te_38', nameEn: 'Forward collision warning', nameAr: 'تحذير الاصطدام الأمامي', category: 'tech_equipment', subcategory: 'safety' },
            { id: 'te_39', nameEn: 'Automatic emergency braking', nameAr: 'الفرملة الطارئة التلقائية', category: 'tech_equipment', subcategory: 'safety' },
            { id: 'te_40', nameEn: 'Cruise control', nameAr: 'مثبت السرعة', category: 'tech_equipment', subcategory: 'safety' },
            { id: 'te_41', nameEn: 'Adaptive cruise control', nameAr: 'مثبت السرعة التكيفي', category: 'tech_equipment', subcategory: 'safety' },
            // Other electronics
            { id: 'te_42', nameEn: 'Remote key/keyless entry', nameAr: 'مفتاح بعيد/دخول بدون مفتاح', category: 'tech_equipment', subcategory: 'other' },
            { id: 'te_43', nameEn: 'Push-button start', nameAr: 'زر تشغيل', category: 'tech_equipment', subcategory: 'other' },
            { id: 'te_44', nameEn: 'Power tailgate', nameAr: 'باب خلفي كهربائي', category: 'tech_equipment', subcategory: 'other' },
            { id: 'te_45', nameEn: 'Central locking', nameAr: 'قفل مركزي', category: 'tech_equipment', subcategory: 'other' },
            { id: 'te_46', nameEn: 'Alarm system', nameAr: 'نظام الإنذار', category: 'tech_equipment', subcategory: 'other' },
            { id: 'te_47', nameEn: 'Battery condition', nameAr: 'حالة البطارية', category: 'tech_equipment', subcategory: 'other' },
            { id: 'te_48', nameEn: 'Charging system', nameAr: 'نظام الشحن', category: 'tech_equipment', subcategory: 'other' },
            { id: 'te_49', nameEn: 'Horn', nameAr: 'البوق', category: 'tech_equipment', subcategory: 'other' },
            { id: 'te_50', nameEn: 'Power steering', nameAr: 'التوجيه المعزز', category: 'tech_equipment', subcategory: 'other' },
        ]
    },
    {
        id: 'body',
        nameEn: 'Body (Exterior)',
        nameAr: 'الهيكل (الخارجي)',
        icon: 'Car',
        items: [
            { id: 'bo_01', nameEn: 'Front bumper condition', nameAr: 'حالة المصد الأمامي', category: 'body', subcategory: 'bumpers' },
            { id: 'bo_02', nameEn: 'Rear bumper condition', nameAr: 'حالة المصد الخلفي', category: 'body', subcategory: 'bumpers' },
            { id: 'bo_03', nameEn: 'Hood condition', nameAr: 'حالة غطاء المحرك', category: 'body', subcategory: 'panels' },
            { id: 'bo_04', nameEn: 'Roof condition', nameAr: 'حالة السقف', category: 'body', subcategory: 'panels' },
            { id: 'bo_05', nameEn: 'Trunk/tailgate condition', nameAr: 'حالة صندوق السيارة/الباب الخلفي', category: 'body', subcategory: 'panels' },
            { id: 'bo_06', nameEn: 'Front left fender', nameAr: 'الرفرف الأمامي الأيسر', category: 'body', subcategory: 'panels' },
            { id: 'bo_07', nameEn: 'Front right fender', nameAr: 'الرفرف الأمامي الأيمن', category: 'body', subcategory: 'panels' },
            { id: 'bo_08', nameEn: 'Rear left quarter panel', nameAr: 'اللوحة الخلفية اليسرى', category: 'body', subcategory: 'panels' },
            { id: 'bo_09', nameEn: 'Rear right quarter panel', nameAr: 'اللوحة الخلفية اليمنى', category: 'body', subcategory: 'panels' },
            { id: 'bo_10', nameEn: 'Driver door', nameAr: 'باب السائق', category: 'body', subcategory: 'doors' },
            { id: 'bo_11', nameEn: 'Passenger door', nameAr: 'باب الراكب', category: 'body', subcategory: 'doors' },
            { id: 'bo_12', nameEn: 'Rear left door', nameAr: 'الباب الخلفي الأيسر', category: 'body', subcategory: 'doors' },
            { id: 'bo_13', nameEn: 'Rear right door', nameAr: 'الباب الخلفي الأيمن', category: 'body', subcategory: 'doors' },
            { id: 'bo_14', nameEn: 'Paint condition overall', nameAr: 'حالة الطلاء الإجمالية', category: 'body', subcategory: 'paint' },
            { id: 'bo_15', nameEn: 'Stone chips', nameAr: 'رقاقات الحجر', category: 'body', subcategory: 'paint' },
            { id: 'bo_16', nameEn: 'Scratches', nameAr: 'الخدوش', category: 'body', subcategory: 'paint' },
            { id: 'bo_17', nameEn: 'Dents', nameAr: 'الانبعاجات', category: 'body', subcategory: 'paint' },
            { id: 'bo_18', nameEn: 'Rust/corrosion', nameAr: 'الصدأ/التآكل', category: 'body', subcategory: 'paint' },
            { id: 'bo_19', nameEn: 'Windshield condition', nameAr: 'حالة الزجاج الأمامي', category: 'body', subcategory: 'glass' },
            { id: 'bo_20', nameEn: 'Side windows', nameAr: 'النوافذ الجانبية', category: 'body', subcategory: 'glass' },
            { id: 'bo_21', nameEn: 'Rear window', nameAr: 'النافذة الخلفية', category: 'body', subcategory: 'glass' },
            { id: 'bo_22', nameEn: 'Front left wheel/rim', nameAr: 'العجلة/الجنط الأمامي الأيسر', category: 'body', subcategory: 'wheels' },
            { id: 'bo_23', nameEn: 'Front right wheel/rim', nameAr: 'العجلة/الجنط الأمامي الأيمن', category: 'body', subcategory: 'wheels' },
            { id: 'bo_24', nameEn: 'Rear left wheel/rim', nameAr: 'العجلة/الجنط الخلفي الأيسر', category: 'body', subcategory: 'wheels' },
            { id: 'bo_25', nameEn: 'Rear right wheel/rim', nameAr: 'العجلة/الجنط الخلفي الأيمن', category: 'body', subcategory: 'wheels' },
            { id: 'bo_26', nameEn: 'Side skirts', nameAr: 'الحواف الجانبية', category: 'body', subcategory: 'trim' },
            { id: 'bo_27', nameEn: 'Exterior trim/moldings', nameAr: 'الزخارف/القوالب الخارجية', category: 'body', subcategory: 'trim' },
            { id: 'bo_28', nameEn: 'Underbody condition', nameAr: 'حالة أسفل السيارة', category: 'body', subcategory: 'underbody' },
        ]
    },
    {
        id: 'interior',
        nameEn: 'Interior',
        nameAr: 'المقصورة الداخلية',
        icon: 'Armchair',
        items: [
            { id: 'in_01', nameEn: 'Driver seat condition', nameAr: 'حالة مقعد السائق', category: 'interior', subcategory: 'seats' },
            { id: 'in_02', nameEn: 'Passenger seat condition', nameAr: 'حالة مقعد الراكب', category: 'interior', subcategory: 'seats' },
            { id: 'in_03', nameEn: 'Rear seats condition', nameAr: 'حالة المقاعد الخلفية', category: 'interior', subcategory: 'seats' },
            { id: 'in_04', nameEn: 'Seat adjustment (electric)', nameAr: 'ضبط المقاعد (كهربائي)', category: 'interior', subcategory: 'seats' },
            { id: 'in_05', nameEn: 'Seat belts', nameAr: 'أحزمة الأمان', category: 'interior', subcategory: 'seats' },
            { id: 'in_06', nameEn: 'Steering wheel condition', nameAr: 'حالة عجلة القيادة', category: 'interior', subcategory: 'controls' },
            { id: 'in_07', nameEn: 'Gear shifter/selector', nameAr: 'ناقل التروس/المحدد', category: 'interior', subcategory: 'controls' },
            { id: 'in_08', nameEn: 'Pedals condition', nameAr: 'حالة الدواسات', category: 'interior', subcategory: 'controls' },
            { id: 'in_09', nameEn: 'Dashboard condition', nameAr: 'حالة لوحة القيادة', category: 'interior', subcategory: 'trim' },
            { id: 'in_10', nameEn: 'Center console', nameAr: 'الكونسول الوسطي', category: 'interior', subcategory: 'trim' },
            { id: 'in_11', nameEn: 'Door panels', nameAr: 'ألواح الأبواب', category: 'interior', subcategory: 'trim' },
            { id: 'in_12', nameEn: 'Headliner', nameAr: 'بطانة السقف', category: 'interior', subcategory: 'trim' },
            { id: 'in_13', nameEn: 'Floor mats/carpet', nameAr: 'حصائر الأرضية/السجاد', category: 'interior', subcategory: 'floor' },
            { id: 'in_14', nameEn: 'Trunk/cargo area', nameAr: 'صندوق السيارة/منطقة الشحن', category: 'interior', subcategory: 'cargo' },
            { id: 'in_15', nameEn: 'Spare tire/repair kit', nameAr: 'إطار احتياطي/طقم إصلاح', category: 'interior', subcategory: 'cargo' },
            { id: 'in_16', nameEn: 'Odors', nameAr: 'الروائح', category: 'interior', subcategory: 'other' },
            { id: 'in_17', nameEn: 'Cleanliness', nameAr: 'النظافة', category: 'interior', subcategory: 'other' },
        ]
    }
];

// For EV vehicles only
export const EV_BATTERY_CATEGORY: InspectionCategory = {
    id: 'ev_battery',
    nameEn: 'EV Battery',
    nameAr: 'بطارية السيارة الكهربائية',
    icon: 'Battery',
    items: [
        { id: 'ev_01', nameEn: 'State of Health (SOH)', nameAr: 'حالة الصحة (SOH)', category: 'ev_battery', subcategory: 'battery' },
        { id: 'ev_02', nameEn: 'Charging port condition', nameAr: 'حالة منفذ الشحن', category: 'ev_battery', subcategory: 'charging' },
        { id: 'ev_03', nameEn: 'AC charging function', nameAr: 'وظيفة الشحن AC', category: 'ev_battery', subcategory: 'charging' },
        { id: 'ev_04', nameEn: 'DC fast charging function', nameAr: 'وظيفة الشحن السريع DC', category: 'ev_battery', subcategory: 'charging' },
        { id: 'ev_05', nameEn: 'Charging cable', nameAr: 'كابل الشحن', category: 'ev_battery', subcategory: 'accessories' },
        { id: 'ev_06', nameEn: 'Battery management system', nameAr: 'نظام إدارة البطارية', category: 'ev_battery', subcategory: 'battery' },
        { id: 'ev_07', nameEn: 'Regenerative braking', nameAr: 'الفرملة المتجددة', category: 'ev_battery', subcategory: 'drivetrain' },
        { id: 'ev_08', nameEn: 'Electric motor function', nameAr: 'وظيفة المحرك الكهربائي', category: 'ev_battery', subcategory: 'drivetrain' },
    ]
};

// Get total inspection item count
export function getTotalInspectionPoints(): number {
    let count = 0;
    for (const category of INSPECTION_CATEGORIES) {
        count += category.items.length;
    }
    return count;
}

// Status badge colors
export const STATUS_COLORS: Record<InspectionStatus, { bg: string; text: string; border: string }> = {
    pass: { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/30' },
    warning: { bg: 'bg-amber-500/10', text: 'text-amber-500', border: 'border-amber-500/30' },
    fail: { bg: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/30' },
    not_tested: { bg: 'bg-neutral-500/10', text: 'text-neutral-500', border: 'border-neutral-500/30' },
};

export const STATUS_LABELS: Record<InspectionStatus, { en: string; ar: string }> = {
    pass: { en: 'Pass', ar: 'ناجح' },
    warning: { en: 'Warning', ar: 'تحذير' },
    fail: { en: 'Fail', ar: 'فشل' },
    not_tested: { en: 'Not Tested', ar: 'لم يُختبر' },
};
