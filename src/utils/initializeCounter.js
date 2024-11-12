import Counter from "../models/Counter.js"; // Adjust the path as needed

const initializeCounter = async () => {
  try {
    const userIdCounter = await Counter.findOne({ name: "userId" });
    if (!userIdCounter) {
      await Counter.create({ name: "userId", value: 1 });
      console.log("Initialized userId counter.");
    }
  } catch (error) {
    console.error("Error initializing counter:", error);
  }
};

export default initializeCounter;
