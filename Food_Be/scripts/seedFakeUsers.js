require("dotenv").config();

const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");

const COUNT = Number(process.env.SEED_USERS_COUNT || 100);
const DEFAULT_PASSWORD = process.env.SEED_USERS_PASSWORD || "123456";

const FIRST_NAMES = [
  "An",
  "Bình",
  "Chi",
  "Dũng",
  "Hà",
  "Hải",
  "Hân",
  "Hằng",
  "Hiếu",
  "Hoàng",
  "Hùng",
  "Khánh",
  "Lâm",
  "Lan",
  "Linh",
  "Minh",
  "Nam",
  "Ngân",
  "Nhung",
  "Phúc",
  "Phương",
  "Quân",
  "Quỳnh",
  "Sơn",
  "Trang",
  "Trinh",
  "Tuấn",
  "Tú",
  "Vân",
  "Vy",
];

const LAST_NAMES = [
  "Nguyễn",
  "Trần",
  "Lê",
  "Phạm",
  "Hoàng",
  "Huỳnh",
  "Phan",
  "Vũ",
  "Võ",
  "Đặng",
  "Bùi",
  "Đỗ",
  "Hồ",
  "Ngô",
  "Dương",
  "Lý",
];

function pad(n, len = 3) {
  return String(n).padStart(len, "0");
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomName(i) {
  const last = LAST_NAMES[randInt(0, LAST_NAMES.length - 1)];
  const first = FIRST_NAMES[randInt(0, FIRST_NAMES.length - 1)];
  return `${last} ${first} ${pad(i, 3)}`;
}

function randomGender() {
  return ["Nam", "Nữ"][randInt(0, 1)];
}

function randomBirthDate(age) {
  const year = new Date().getFullYear() - age;
  const month = randInt(1, 12);
  const day = randInt(1, 28);
  return `${year}-${pad(month, 2)}-${pad(day, 2)}`;
}

function randomPhone(i) {
  // 10 digits, Vietnam-ish mobile prefix; keep deterministic-ish uniqueness
  const prefixes = ["032", "033", "034", "035", "036", "037", "038", "039", "070", "076", "077", "078", "079", "081", "082", "083", "084", "085", "086", "088", "089", "090", "091", "092", "093", "094", "096", "097", "098", "099"];
  const prefix = prefixes[randInt(0, prefixes.length - 1)];
  const tail = String((1000000 + i * 97) % 10000000).padStart(7, "0");
  return `${prefix}${tail}`;
}

async function main() {
  const host = process.env.DB_HOST || "127.0.0.1";
  const user = process.env.DB_USER || "root";
  const password = process.env.DB_PASSWORD || "";
  const database = process.env.DB_NAME || "FoodStore";

  const connection = await mysql.createConnection({
    host,
    user,
    password,
    database,
  });

  try {
    const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

    const values = [];
    for (let i = 1; i <= COUNT; i++) {
      const email = `user${pad(i, 3)}@example.com`;
      const ten = randomName(i);
      const tuoi = randInt(18, 55);
      const gioitinh = randomGender();
      const ngaysinh = randomBirthDate(tuoi);
      const sdt = randomPhone(i);
      values.push([email, passwordHash, ten, tuoi, gioitinh, ngaysinh, sdt, "Customer"]);
    }

    const sql = `
      INSERT INTO User (email, password, ten, tuoi, gioitinh, ngaysinh, sdt, role)
      VALUES ?
      ON DUPLICATE KEY UPDATE
        ten = VALUES(ten),
        tuoi = VALUES(tuoi),
        gioitinh = VALUES(gioitinh),
        ngaysinh = VALUES(ngaysinh),
        sdt = VALUES(sdt),
        role = VALUES(role)
    `;

    const [result] = await connection.query(sql, [values]);

    console.log(
      `✅ Seeded ${COUNT} users (password: "${DEFAULT_PASSWORD}"). Affected rows: ${result.affectedRows}`
    );
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});

