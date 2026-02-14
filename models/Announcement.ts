import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAnnouncement extends Document {
    schoolId: mongoose.Types.ObjectId;
    title: string;
    content: string;
    targetAudience: 'ALL' | 'TEACHERS' | 'PARENTS' | 'STUDENTS';
    authorName: string;
    isPublished: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const AnnouncementSchema: Schema<IAnnouncement> = new Schema(
    {
        schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
        title: { type: String, required: true },
        content: { type: String, required: true },
        targetAudience: {
            type: String,
            enum: ['ALL', 'TEACHERS', 'PARENTS', 'STUDENTS'],
            default: 'ALL'
        },
        authorName: { type: String, required: true },
        isPublished: { type: Boolean, default: true },
    },
    { timestamps: true }
);

const Announcement: Model<IAnnouncement> =
    mongoose.models.Announcement || mongoose.model<IAnnouncement>("Announcement", AnnouncementSchema);

export default Announcement;
