import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: [true, 'Project Name must be unique'],
    trim: true,
    lowercase: true,
  },

  // 🔥 Change starts here
  users: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // capital 'U' because your model is exported as "User"
      required: true,
    }
  ]
  // 🔥 Change ends here
});

const Project = mongoose.model("Project", projectSchema);
export default Project;
