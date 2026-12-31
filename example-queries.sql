-- Example Queries for Zepp Life Health Data
-- Các truy vấn mẫu để phân tích dữ liệu sức khỏe

-- ============================================================
-- 1. HOẠT ĐỘNG HÀNG NGÀY (Activity)
-- ============================================================

-- Tổng số bước 30 ngày gần nhất
SELECT 
    date,
    steps,
    distance,
    calories,
    ROUND(distance / steps, 2) as avg_step_length
FROM activity
ORDER BY date DESC
LIMIT 30;

-- Thống kê theo tháng
SELECT 
    SUBSTR(date, 1, 7) as month,
    COUNT(*) as days,
    SUM(steps) as total_steps,
    ROUND(AVG(steps), 0) as avg_steps_per_day,
    SUM(calories) as total_calories
FROM activity
GROUP BY month
ORDER BY month DESC;

-- Ngày hoạt động nhiều nhất
SELECT 
    date,
    steps,
    distance,
    calories
FROM activity
ORDER BY steps DESC
LIMIT 10;


-- ============================================================
-- 2. NHỊP TIM (Heart Rate)
-- ============================================================

-- Nhịp tim trung bình theo ngày
SELECT 
    date,
    COUNT(*) as measurements,
    ROUND(AVG(heartRate), 1) as avg_hr,
    MIN(heartRate) as min_hr,
    MAX(heartRate) as max_hr,
    ROUND(MAX(heartRate) - MIN(heartRate), 0) as range_hr
FROM heartrate_auto
GROUP BY date
ORDER BY date DESC
LIMIT 30;

-- Phân bố nhịp tim theo khoảng
SELECT 
    CASE 
        WHEN heartRate < 60 THEN '<60 (Nghỉ ngơi)'
        WHEN heartRate BETWEEN 60 AND 100 THEN '60-100 (Bình thường)'
        WHEN heartRate BETWEEN 101 AND 140 THEN '101-140 (Nhẹ)'
        WHEN heartRate BETWEEN 141 AND 160 THEN '141-160 (Vừa phải)'
        ELSE '>160 (Cao)'
    END as hr_zone,
    COUNT(*) as measurements,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM heartrate_auto), 2) as percentage
FROM heartrate_auto
GROUP BY hr_zone
ORDER BY MIN(heartRate);

-- Nhịp tim theo giờ trong ngày
SELECT 
    SUBSTR(time, 1, 2) as hour,
    COUNT(*) as measurements,
    ROUND(AVG(heartRate), 1) as avg_hr
FROM heartrate_auto
GROUP BY hour
ORDER BY hour;


-- ============================================================
-- 3. GIẤC NGỦ (Sleep)
-- ============================================================

-- Thống kê giấc ngủ 30 ngày gần nhất
SELECT 
    date,
    ROUND((deepSleepTime + shallowSleepTime) / 60.0, 1) as total_hours,
    ROUND(deepSleepTime / 60.0, 1) as deep_hours,
    ROUND(shallowSleepTime / 60.0, 1) as shallow_hours,
    ROUND(REMTime / 60.0, 1) as rem_hours,
    wakeTime as wake_minutes,
    start as sleep_start,
    stop as sleep_stop
FROM sleep
WHERE deepSleepTime > 0
ORDER BY date DESC
LIMIT 30;

-- Trung bình giấc ngủ theo tháng
SELECT 
    SUBSTR(date, 1, 7) as month,
    COUNT(*) as nights,
    ROUND(AVG((deepSleepTime + shallowSleepTime) / 60.0), 1) as avg_total_hours,
    ROUND(AVG(deepSleepTime / 60.0), 1) as avg_deep_hours,
    ROUND(AVG(deepSleepTime * 100.0 / (deepSleepTime + shallowSleepTime)), 1) as deep_sleep_percentage
FROM sleep
WHERE deepSleepTime > 0
GROUP BY month
ORDER BY month DESC;

-- Chất lượng giấc ngủ (phân loại)
SELECT 
    date,
    ROUND((deepSleepTime + shallowSleepTime) / 60.0, 1) as total_hours,
    CASE 
        WHEN (deepSleepTime + shallowSleepTime) / 60.0 >= 7 AND deepSleepTime / 60.0 >= 1.5 THEN 'Tốt'
        WHEN (deepSleepTime + shallowSleepTime) / 60.0 >= 6 AND deepSleepTime / 60.0 >= 1.0 THEN 'Khá'
        ELSE 'Cần cải thiện'
    END as quality
FROM sleep
WHERE deepSleepTime > 0
ORDER BY date DESC
LIMIT 30;


-- ============================================================
-- 4. CÂN NẶNG VÀ CHỈ SỐ CƠ THỂ (Body)
-- ============================================================

-- Lịch sử cân nặng
SELECT 
    DATE(time) as date,
    weight,
    height,
    bmi,
    CASE 
        WHEN bmi < 18.5 THEN 'Thiếu cân'
        WHEN bmi BETWEEN 18.5 AND 24.9 THEN 'Bình thường'
        WHEN bmi BETWEEN 25 AND 29.9 THEN 'Thừa cân'
        ELSE 'Béo phì'
    END as bmi_category
FROM body
ORDER BY time DESC;

-- Thay đổi cân nặng theo thời gian
SELECT 
    DATE(time) as date,
    weight,
    weight - LAG(weight) OVER (ORDER BY time) as weight_change,
    bmi
FROM body
ORDER BY time DESC;


-- ============================================================
-- 5. THỂ THAO (Sport)
-- ============================================================

-- Danh sách hoạt động thể thao
SELECT 
    type,
    DATE(startTime) as date,
    ROUND("sportTime(s)" / 60.0, 0) as duration_minutes,
    ROUND("distance(m)" / 1000.0, 2) as distance_km,
    "calories(kcal)" as calories,
    ROUND("avgPace(/meter)" * 1000, 2) as avg_pace_per_km
FROM sport
ORDER BY startTime DESC;

-- Thống kê theo loại thể thao
SELECT 
    type,
    COUNT(*) as sessions,
    ROUND(SUM("sportTime(s)") / 3600.0, 1) as total_hours,
    ROUND(AVG("sportTime(s)" / 60.0), 0) as avg_duration_minutes,
    ROUND(SUM("distance(m)") / 1000.0, 1) as total_km,
    ROUND(SUM("calories(kcal)"), 0) as total_calories
FROM sport
GROUP BY type
ORDER BY sessions DESC;


-- ============================================================
-- 6. PHÂN TÍCH HOẠT ĐỘNG THEO GIỜ (Activity Minute)
-- ============================================================

-- Phân bố hoạt động theo giờ trong ngày
SELECT 
    SUBSTR(time, 1, 2) as hour,
    COUNT(*) as records,
    SUM(steps) as total_steps,
    ROUND(AVG(steps), 1) as avg_steps_per_minute
FROM activity_minute
WHERE steps > 0
GROUP BY hour
ORDER BY hour;

-- Phút hoạt động nhiều nhất
SELECT 
    date,
    time,
    steps
FROM activity_minute
ORDER BY steps DESC
LIMIT 20;


-- ============================================================
-- 7. PHÂN TÍCH GIAI ĐOẠN HOẠT ĐỘNG (Activity Stage)
-- ============================================================

-- Thống kê các giai đoạn hoạt động
SELECT 
    date,
    COUNT(*) as sessions,
    SUM(steps) as total_steps,
    ROUND(SUM(distance), 0) as total_distance,
    SUM(calories) as total_calories
FROM activity_stage
GROUP BY date
ORDER BY date DESC
LIMIT 30;


-- ============================================================
-- 8. TỔNG HỢP & TƯƠNG QUAN (Comprehensive Analysis)
-- ============================================================

-- Tổng hợp theo ngày (kết hợp activity + sleep + heart rate)
SELECT 
    a.date,
    a.steps,
    a.calories as activity_calories,
    ROUND((s.deepSleepTime + s.shallowSleepTime) / 60.0, 1) as sleep_hours,
    ROUND(h.avg_hr, 1) as avg_heart_rate
FROM activity a
LEFT JOIN sleep s ON a.date = s.date
LEFT JOIN (
    SELECT date, AVG(heartRate) as avg_hr
    FROM heartrate_auto
    GROUP BY date
) h ON a.date = h.date
ORDER BY a.date DESC
LIMIT 30;

-- Tương quan giữa số bước và giấc ngủ
SELECT 
    CASE 
        WHEN a.steps < 5000 THEN '<5000'
        WHEN a.steps BETWEEN 5000 AND 10000 THEN '5000-10000'
        ELSE '>10000'
    END as steps_range,
    COUNT(*) as days,
    ROUND(AVG((s.deepSleepTime + s.shallowSleepTime) / 60.0), 1) as avg_sleep_hours,
    ROUND(AVG(s.deepSleepTime / 60.0), 1) as avg_deep_sleep_hours
FROM activity a
JOIN sleep s ON a.date = s.date
WHERE s.deepSleepTime > 0
GROUP BY steps_range;


-- ============================================================
-- 9. THỐNG KÊ TỔNG QUAN (Overall Statistics)
-- ============================================================

-- Tổng quan tất cả các bảng
SELECT 'activity' as table_name, COUNT(*) as records FROM activity
UNION ALL
SELECT 'activity_minute', COUNT(*) FROM activity_minute
UNION ALL
SELECT 'activity_stage', COUNT(*) FROM activity_stage
UNION ALL
SELECT 'body', COUNT(*) FROM body
UNION ALL
SELECT 'heartrate', COUNT(*) FROM heartrate
UNION ALL
SELECT 'heartrate_auto', COUNT(*) FROM heartrate_auto
UNION ALL
SELECT 'sleep', COUNT(*) FROM sleep
UNION ALL
SELECT 'sleep_minute', COUNT(*) FROM sleep_minute
UNION ALL
SELECT 'sport', COUNT(*) FROM sport
UNION ALL
SELECT 'user', COUNT(*) FROM user
UNION ALL
SELECT 'health_data', COUNT(*) FROM health_data;

-- Phạm vi thời gian dữ liệu
SELECT 
    'activity' as source,
    MIN(date) as from_date,
    MAX(date) as to_date,
    COUNT(DISTINCT date) as total_days
FROM activity
UNION ALL
SELECT 
    'heartrate_auto',
    MIN(date),
    MAX(date),
    COUNT(DISTINCT date)
FROM heartrate_auto
UNION ALL
SELECT 
    'sleep',
    MIN(date),
    MAX(date),
    COUNT(DISTINCT date)
FROM sleep;


-- ============================================================
-- 10. THÔNG TIN NGƯỜI DÙNG (User Info)
-- ============================================================

-- Thông tin người dùng
SELECT 
    userId,
    nickName,
    CASE gender WHEN 1 THEN 'Nam' ELSE 'Nữ' END as gender,
    height as height_cm,
    weight as weight_kg,
    birthday
FROM user;
