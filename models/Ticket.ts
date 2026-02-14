import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITicket extends Document {
    subject: string;
    message: string;
    status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    schoolId: mongoose.Types.ObjectId;
    contactEmail: string;
    createdAt: Date;
    updatedAt: Date;
}

const TicketSchema = new Schema<ITicket>(
    {
        subject: { type: String, required: true },
        message: { type: String, required: true },
        status: { type: String, enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED'], default: 'OPEN' },
        priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'MEDIUM' },
        schoolId: { type: Schema.Types.ObjectId, ref: 'School' },
        contactEmail: { type: String }
    },
    { timestamps: true }
);

const Ticket: Model<ITicket> =
    mongoose.models.Ticket || mongoose.model<ITicket>("Ticket", TicketSchema);

export default Ticket;
