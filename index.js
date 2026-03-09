//imports
import express from "express"
import mongoose from "mongoose"
import dotenv from "dotenv"

dotenv.config();

//App setup

export const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
mongoose.connect(process.env.MONGO_URL)
.then(()=>{
  console.log("Connected to MongoDB");
})
.catch((err)=>{
  console.error("MongoDB connection error",err);
});

//Schemas
export const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
},
  content: {
    type: String,
    required: true
  }
});

const Note= mongoose.model("Note", noteSchema, "Crud");
app.get("/", (req, res) => {
  res.send("Notes API root route works!!!");
});

app.get("/notes", async (req, res) => {
  try{
    const notes = await Note.find({});
    console.log(notes);
    res.status(200).json(notes);
  } catch (err){
    res.status(500).json({error: "Failed to fetch notes"});
  }
});

app.post("/notes",async(req,res)=>{
  try{
    const {title,content}=req.body;
    if (!title || !content){
      return res.status(400).json({
        error: "title and content required"
      });
    }
    //New note
    const newNote= new Note({title, content});
    const savedNote = await newNote.save();

    res.status(201).json(savedNote);
  }
    catch (err){
      res.status(500).json({
        error: "Failed to create note"
      })
    }
  }
);

app.put("/notes/:id",async (req,res)=>{
  try{
    const id= req.params.id;
    const {title,content}= req.body;
     
    if (!title || !content){
      return res.status(400).json({
        error: "title and content required"
    });
  }

  const updatedNote = await
  Note.findByIdAndUpdate(
    id,
    {title,content},
    {new: true, runValidators: true}
  );

  if (!updatedNote){
    return res.status(404).json({
      error: "Note not found"
    });
  }
     res.json(updatedNote);
  } catch (err) {
    console.error("PUT /notes/:id error:",err);
    res.status(500).json({ error: "Failed to update note" });
  }
});

app.delete("/notes/:id",async (req,res)=>{
  try{
    const id = req.params.id;
    const deletedNote = await Note.findByIdAndDelete(id);

    if (!deletedNote){
      return res.status(404).json({
        error: "Note not found"
      });
    }
      res.json({
        message: "Note deleted successfully",
        deletedNote,
      });
    } catch (err){
      console.error("DELETE /notes/:id error:",err);
      res.status(500).json({
        error: "Failed to delete note",
      });
    }
  
  });
  


app.listen(PORT, () => {
  console.log("=== SERVER STARTED ===");
  console.log("http://localhost:3000");
  console.log("http://localhost:3000/notes");
  console.log("====================");
});