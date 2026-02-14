import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBlogPost extends Document {
    schoolId: mongoose.Schema.Types.ObjectId;
    title: string;
    slug: string; // URL friendly
    content: string; // Markdown/HTML
    coverImage?: string;

    isPublished: boolean;
    author: string;

    images?: string[];
    documents?: { name: string; url: string }[];
    expiresAt?: Date;

    createdAt: Date;
    updatedAt: Date;
}

const BlogPostSchema = new Schema<IBlogPost>(
    {
        schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
        title: { type: String, required: true },
        slug: { type: String, required: true },
        content: { type: String, required: true },
        coverImage: { type: String },

        images: [{ type: String }], // Array of image URLs
        documents: [{
            name: { type: String },
            url: { type: String }
        }],

        isPublished: { type: Boolean, default: false },
        author: { type: String, required: true },

        expiresAt: { type: Date } // For TTL
    },
    { timestamps: true }
);

// Unique slug per school
BlogPostSchema.index({ schoolId: 1, slug: 1 }, { unique: true });

// TTL Index: Expire documents 0 seconds after the `expiresAt` time is reached
BlogPostSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const BlogPost: Model<IBlogPost> =
    mongoose.models.BlogPost || mongoose.model<IBlogPost>("BlogPost", BlogPostSchema);

export default BlogPost;
