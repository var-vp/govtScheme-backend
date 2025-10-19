import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Load schemes
const schemes = JSON.parse(fs.readFileSync(path.join(__dirname, "schemes.json"), "utf-8"));

app.get("/", (req, res) => {
  res.send("Government Scheme Recommendation API is running...");
});

app.post("/recommend", (req, res) => {
  const { 
    age, 
    gender, 
    category,
    income, 
    educationalQualification,
    state,
    maritalStatus,
    familySize,
    employmentType,
    disabilityStatus 
  } = req.body;

  const recommended = schemes.filter(scheme => {
    // Basic age check
    const meetsAgeRequirement = age >= scheme.age_min && 
      (!scheme.age_max || age <= scheme.age_max);

    // Gender check
    const meetsGenderRequirement = scheme.gender.includes("Any") || 
      scheme.gender.includes(gender);

    // Category/Occupation check
    const meetsCategoryRequirement = scheme.category.toLowerCase() === 
      category.toLowerCase();

    // Income check - if scheme has no limit, everyone is eligible
    const meetsIncomeRequirement = !scheme.income_limit || 
      income <= scheme.income_limit;

    // Education check
    const meetsEducationRequirement = scheme.educational_qualification.includes("Any") || 
      scheme.educational_qualification.includes(educationalQualification);

    // State check
    const meetsStateRequirement = scheme.state === "All" || 
      scheme.state === state;

    // Marital status check
    const meetsMaritalRequirement = scheme.marital_status.includes("Any") || 
      scheme.marital_status.includes(maritalStatus);

    // Family size check - if no max size specified, any size is eligible
    const meetsFamilyRequirement = !scheme.family_size_max || 
      familySize <= scheme.family_size_max;

    // Employment type check
    const meetsEmploymentRequirement = scheme.employment_type.includes("Any") || 
      scheme.employment_type.includes(employmentType);

    // Disability status check
    const meetsDisabilityRequirement = scheme.disability_eligible || 
      !disabilityStatus;

    return meetsAgeRequirement && 
           meetsGenderRequirement && 
           meetsCategoryRequirement && 
           meetsIncomeRequirement && 
           meetsEducationRequirement && 
           meetsStateRequirement && 
           meetsMaritalRequirement && 
           meetsFamilyRequirement && 
           meetsEmploymentRequirement && 
           meetsDisabilityRequirement;
  });

  res.json(recommended);
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
