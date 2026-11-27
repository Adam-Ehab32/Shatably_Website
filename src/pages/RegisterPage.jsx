import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./styles/register.css";

export const EGYPT_GOVERNORATES = [
  { id: "cairo", name: "Cairo" },
  { id: "giza", name: "Giza" },
  { id: "alexandria", name: "Alexandria" },
  { id: "dakahlia", name: "Dakahlia" },
  { id: "red_sea", name: "Red Sea" },
  { id: "beheira", name: "Beheira" },
  { id: "fayoum", name: "Fayoum" },
  { id: "gharbiya", name: "Gharbiya" },
  { id: "ismailia", name: "Ismailia" },
  { id: "monufya", name: "Monufya" },
  { id: "minya", name: "Minya" },
  { id: "qalyubiya", name: "Qalyubiya" },
  { id: "new_valley", name: "New Valley" },
  { id: "suez", name: "Suez" },
  { id: "aswan", name: "Aswan" },
  { id: "assiut", name: "Assiut" },
  { id: "beni_suef", name: "Beni Suef" },
  { id: "port_said", name: "Port Said" },
  { id: "damietta", name: "Damietta" },
  { id: "sharkia", name: "Sharkia" },
  { id: "south_sinai", name: "South Sinai" },
  { id: "kafr_el_sheikh", name: "Kafr El Sheikh" },
  { id: "matrouh", name: "Matrouh" },
  { id: "qena", name: "Qena" },
  { id: "north_sinai", name: "North Sinai" },
  { id: "sohag", name: "Sohag" },
  { id: "luxor", name: "Luxor" },
];

export const CITIES_BY_GOVERNORATE = {
  cairo: ["Cairo", "New Cairo", "Nasr City", "Heliopolis", "Maadi", "Helwan", "Shorouk", "Badr City"],
  giza: ["Giza", "6th of October", "Sheikh Zayed", "Hawamdiyah", "Badrasheen", "Atfih", "Al Ayat", "Kerdasa"],
  alexandria: ["Alexandria", "Borg El Arab", "New Borg El Arab", "Amreya"],
  dakahlia: ["Mansoura", "Talkha", "Mit Ghamr", "Dikirnis", "Manzala", "Belqas", "Sinbellawein"],
  red_sea: ["Hurghada", "Safaga", "Quseir", "Marsa Alam", "Ras Gharib", "Shalateen", "Halaib"],
  beheira: ["Damanhur", "Kafr El Dawwar", "Rashid", "Edko", "Abu Hummus", "Itay El Barud", "Kom Hamada", "Badr"],
  fayoum: ["Fayoum", "Sinnuris", "Tamiya", "Ibsheway", "Youssef El Seddik", "Etsa"],
  gharbiya: ["Tanta", "El Mahalla El Kubra", "Kafr El Zayat", "Zifta", "Samannud", "Basyoun", "Qutur", "Santah"],
  ismailia: ["Ismailia", "Fayed", "Qantara Sharq", "Qantara Gharb", "Abu Suweir", "Tel El Kebir"],
  monufya: ["Shibin El Kom", "Menouf", "Sadat City", "Ashmoun", "Quesna", "Berket El Sabaa", "Tala", "El Shohada"],
  minya: ["Minya", "Mallawi", "Samalut", "Beni Mazar", "Maghagha", "Abu Qurqas", "Matay", "Deir Mawas"],
  qalyubiya: ["Banha", "Shubra El Kheima", "Qalyub", "El Khanka", "El Qanater El Khayriya", "Kafr Shukr", "Tukh", "El Obour"],
  new_valley: ["Kharga", "Dakhla", "Farafra", "Baris", "Balat"],
  suez: ["Suez", "Ain Sokhna"],
  aswan: ["Aswan", "Kom Ombo", "Edfu", "Daraw", "Nasr El Nuba", "Abu Simbel"],
  assiut: ["Assiut", "Dairut", "Manfalut", "Abnub", "El Quseyya", "Abu Tig", "Sidfa", "El Badari"],
  beni_suef: ["Beni Suef", "Nasser", "Beba", "El Wasta", "Ihnasya", "Biba", "Sumusta"],
  port_said: ["Port Said", "Port Fuad"],
  damietta: ["Damietta", "New Damietta", "Faraskur", "Zarqa", "Kafr Saad"],
  sharkia: ["Zagazig", "10th of Ramadan", "Bilbeis", "Minya El Qamh", "Abu Kabir", "Faqus", "Hehia", "Diyarb Negm"],
  south_sinai: ["El Tor", "Sharm El Sheikh", "Dahab", "Nuweiba", "Saint Catherine", "Taba", "Ras Sudr", "Abu Zenima"],
  kafr_el_sheikh: ["Kafr El Sheikh", "Desouk", "Baltim", "Qallin", "Sidi Salem", "Biyala", "Fuwwah", "Metoubes"],
  matrouh: ["Marsa Matrouh", "El Alamein", "New Alamein", "Siwa", "Sidi Barrani", "El Dabaa", "El Hamam", "El Salloum"],
  qena: ["Qena", "Nag Hammadi", "Qus", "Dishna", "Farshut", "Abu Tesht", "El Waqf", "Naqada"],
  north_sinai: ["Arish", "Bir Al Abd", "Sheikh Zuweid", "Rafah", "Nakhl", "El Hassana"],
  sohag: ["Sohag", "Akhmim", "Girga", "Tahta", "Tima", "El Balyana", "Dar El Salam", "Juhayna"],
  luxor: ["Luxor", "Esna", "Armant", "El Tod", "El Zeiniya"],
};

export default function RegisterPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    Fname: "",
    Lname: "",
    email: "",
    password: "",
    phone: "",
    governorate: "",
    city: "",
    street: "",
    userType: "",
  });

  const [errors, setErrors] = useState({});

  const cities = formData.governorate
    ? CITIES_BY_GOVERNORATE[formData.governorate] || []
    : [];

  const handleChange = (e) => {
    const { id, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [id]: value,
      ...(id === "governorate" ? { city: "" } : {}),
    }));

    setErrors((prev) => ({
      ...prev,
      [id]: "",
      ...(id === "governorate" ? { city: "" } : {}),
    }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.Fname.trim()) {
      newErrors.Fname = "First name is required.";
    } else if (formData.Fname.trim().length < 2) {
      newErrors.Fname = "First name must be at least 2 characters.";
    }

    if (!formData.Lname.trim()) {
      newErrors.Lname = "Last name is required.";
    } else if (formData.Lname.trim().length < 2) {
      newErrors.Lname = "Last name must be at least 2 characters.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!formData.password) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^01[0125][0-9]{8}$/.test(formData.phone)) {
      newErrors.phone = "Enter a valid 11-digit Egyptian mobile number.";
    }

    if (!formData.governorate) {
      newErrors.governorate = "Governorate is required.";
    }

    if (!formData.city) {
      newErrors.city = "City is required.";
    }

    if (!formData.userType) {
      newErrors.userType = "User type is required.";
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    navigate("/DashboardPage");
  };

  const loginNavigate = () => {
    navigate("/LoginPage");
  };

  return (
    <form className="RegisterBox" onSubmit={handleSubmit} noValidate>
      <div className="name">
        <label className="lblFname" htmlFor="Fname">First Name</label>
        <input
          id="Fname"
          placeholder="Adam"
          type="text"
          minLength={2}
          maxLength={40}
          value={formData.Fname}
          onChange={handleChange}
          required
        />
        {errors.Fname && <span className="error">{errors.Fname}</span>}

        <label className="lblLname" htmlFor="Lname">Last Name</label>
        <input
          id="Lname"
          placeholder="Adam"
          type="text"
          minLength={2}
          maxLength={40}
          value={formData.Lname}
          onChange={handleChange}
          required
        />
        {errors.Lname && <span className="error">{errors.Lname}</span>}
      </div>

      <div className="EmailandPassword">
        <label className="lblEmail" htmlFor="email">Email</label>
        <input
          id="email"
          placeholder="Ename@example.com"
          type="email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        {errors.email && <span className="error">{errors.email}</span>}

        <label className="lblPassword" htmlFor="password">Password</label>
        <input
          id="password"
          placeholder="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          required
        />
        {errors.password && <span className="error">{errors.password}</span>}
      </div>

      <div className="PhoneNumber">
        <label className="lblPhoneNumber" htmlFor="phone">Phone</label>
        <input
          id="phone"
          placeholder="01xxxxxxxxx"
          maxLength={11}
          minLength={11}
          type="tel"
          inputMode="numeric"
          pattern="[0-9]*"
          value={formData.phone}
          onChange={handleChange}
          required
        />
        {errors.phone && <span className="error">{errors.phone}</span>}
      </div>

      <div className="Address">
        <label className="lblGovernorate" htmlFor="governorate">Governorate</label>
        <select
          id="governorate"
          value={formData.governorate}
          onChange={handleChange}
          required
        >
          <option value="" disabled>
            Select Governorate
          </option>
          {EGYPT_GOVERNORATES.map((gov) => (
            <option key={gov.id} value={gov.id}>
              {gov.name}
            </option>
          ))}
        </select>
        {errors.governorate && <span className="error">{errors.governorate}</span>}

        <label className="lblCity" htmlFor="city">City</label>
        <select
          id="city"
          value={formData.city}
          onChange={handleChange}
          disabled={!formData.governorate}
          required
        >
          <option value="" disabled>
            Select City
          </option>
          {cities.map((cityName) => (
            <option key={cityName} value={cityName}>
              {cityName}
            </option>
          ))}
          <option value="other">Other</option>
        </select>
        {errors.city && <span className="error">{errors.city}</span>}

        <label className="lblStreet" htmlFor="street">Street</label>
        <input
          id="street"
          placeholder="Street"
          type="text"
          value={formData.street}
          onChange={handleChange}
        />
      </div>

      <div className="UserType">
        <label className="lblUserType" htmlFor="userType">User Type</label>
        <select
          id="userType"
          value={formData.userType}
          onChange={handleChange}
          required
        >
          <option value="" disabled>
            Select User Type
          </option>
          <option value="admin">Admin</option>
          <option value="provider">Provider</option>
          <option value="client">Client</option>
        </select>
        {errors.userType && <span className="error">{errors.userType}</span>}
      </div>

      <div className="RegisterButton">
        <button type="submit">Register</button>
      </div>

      <div className="LoginLink">
        <p>
          <span role="button" tabIndex={0} onClick={loginNavigate}>
            Already have an account?
          </span>
        </p>
      </div>
    </form>
  );
}