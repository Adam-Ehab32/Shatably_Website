import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import  "./styles/register.css";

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

  const navigate=useNavigate();
  const [FormData, setFormData] = useState({
    Fname: "",
    Lname: "",
    email: "",
    password: "",
    phone: "",
    Governorate: "",
    City: "",
    Street: "",
    UserType: ""
  });
  const [governorate, setGovernorate] = useState("");
  const [city, setCity] = useState("");
  const cities = governorate ? CITIES_BY_GOVERNORATE[governorate] || [] : [];
  // const handleChange = (e) => {
  //   const { id, value } = e.target;
  //   setFormData((prevFormData) => ({
  //     ...prevFormData,
  //     [id]: value
  //   }));
  // }
  const loginNavigate = () => {
    navigate("/LoginPage");
  }

  const handleClick =() =>{
    navigate("./DashboardPage.jsx")
  }
  return (
    <div className="RegisterBox">
      <div className="name">
        <label className="lblFname" htmlFor="Fname">First Name</label>
        <input id="Fname" placeholder="Adam" type="text" minLength={2} maxLength={40} required></input>

        <label className="lblLname" htmlFor="Lname">Last Name</label>
        <input id="Lname" placeholder="Adam" type="text" minLength={2} maxLength={40} required></input>
      </div>

      <div className="EmailandPassword">
        <label className="lblEmail" htmlFor="email">Email</label>
        <input id="email" placeholder="Ename@example.com" type="email" required></input>

        <label className="lblPassword" htmlFor="password">Password</label>
        <input id="password" placeholder="password" type="password" required></input>
      </div>
      <div className="PhoneNumber">
        <label className="lblPhoneNumber" htmlFor="PhoneNumber">Phone</label>
        <input id="PhoneNumber" placeholder="01xxxxxxxxx" maxLength={11} minLength={11}
         type="tel" inputMode="numeric" pattern="[0-9]*" value={FormData.phone} required >
         </input>
      </div>


      <div className="Address">
         <label className="lblGovernorate" htmlFor="Governorate">Governorate</label>
        <select id="Governorate" value={governorate} onChange={(e) => setGovernorate(e.target.value)} required>
          <option value="" disabled>
            Select Governorate
          </option>
          {Object.keys(CITIES_BY_GOVERNORATE).map((gov) => (
            <option key={gov} value={gov}>
              {gov.charAt(0).toUpperCase() + gov.slice(1)}
            </option>
          ))}
        </select>

         <label className="lblCity" htmlFor="City">City</label>
        <select id="City" value={city} onChange={(e) => setCity(e.target.value)} required>
          <option value="" disabled>
            Select City
          </option>
          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>

         <label className="lblStreet" htmlFor="Street">Street</label>
        <input id="Street" placeholder="Street " type="text"></input>
      </div>

    <div className="UserType">

      <label className="lblUserType" htmlFor="UserType">User Type</label>
      <select id="UserType" placeholder="Select User Type" type="" required>
        <option value="" disabled>
          Select User Type
        </option>
        <option value="admin">Admin</option>
        <option value="provider">Provider</option>
        <option value="client">Client</option>
      </select>
    </div>
    <div className="RegisterButton">
      <button  type="submit">Register</button>
    </div>
    <div className="LoginLink">
      <p> <span role="button" tabindex="0" onClick={loginNavigate}>Already have an account?</span></p>
    </div>
    </div>

  );
}
