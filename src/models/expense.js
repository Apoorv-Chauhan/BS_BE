import mongoose from "mongoose";

const ExpenseSchem = new mongoose.Schema({
    
    expensiveName: {type: String, required: true},
    amount: {type: Number, required: true},
    date: {type: Date, default: Date.now},
    createdBy:{type: String, required: true},
    createdAt: {type:Date, default: Date.now}
    });


    const expense = mongoose.model("expense", ExpenseSchem);

    export default expense;