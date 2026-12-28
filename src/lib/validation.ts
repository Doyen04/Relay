import { z } from "zod";

export const roleSchema = z.enum(["Top head", "Department head", "Member"]);

export const avatarToneSchema = z.enum(["lilac", "sand", "violet", "plum"]);

export const signInSchema = z.object({
    email: z.email("Enter a valid work email."),
    password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z.object({
    name: z.string().trim().min(1, "Enter your full name.").max(120),
    email: z.email("Enter a valid work email."),
    department: z.string().trim().min(1, "Select your department."),
    password: z.string().min(8, "Use at least 8 characters.").max(128),
});

export const forgotPasswordSchema = z.object({
    email: z.email("Enter a valid work email."),
});

export const resetPasswordSchema = z
    .object({
        token: z.string().min(1, "Reset token is missing."),
        password: z.string().min(8, "Use at least 8 characters.").max(128),
        confirmPassword: z.string().min(1, "Confirm your password."),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords don’t match.",
        path: ["confirmPassword"],
    });

export const verifyEmailSchema = z.object({
    email: z.email("Enter a valid work email.").optional(),
    code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code."),
});

export const updateProfileSchema = z.object({
    name: z.string().trim().min(1, "Name is required.").max(120),
    email: z.email("Enter a valid work email."),
    bio: z.string().trim().max(500).optional(),
    avatarColor: avatarToneSchema.optional(),
    image: z.string().nullable().optional(),
});

export const updatePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, "Enter your current password."),
        newPassword: z.string().min(8, "Use at least 8 characters.").max(128),
        confirmPassword: z.string().min(1, "Confirm your new password."),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords don’t match.",
        path: ["confirmPassword"],
    });

export const adminCreateUserSchema = z.object({
    name: z.string().trim().min(1, "Enter a full name.").max(120),
    email: z.email("Enter a valid work email."),
    title: z.string().trim().max(120).optional(),
    bio: z.string().trim().max(500).optional(),
    department: z.string().trim().min(1, "Select a department."),
    role: roleSchema.default("Member"),
    notifications: z.boolean().default(true),
    avatarColor: avatarToneSchema.optional(),
    avatarImage: z.string().optional(),
});

export const selfUpdateUserSchema = z
    .object({
        name: z.string().trim().min(1).max(120).optional(),
        email: z.email("Enter a valid work email.").optional(),
        bio: z.string().trim().max(500).nullable().optional(),
        notifications: z.boolean().optional(),
        online: z.boolean().optional(),
        avatarColor: avatarToneSchema.optional(),
        avatarImage: z.string().nullable().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "Provide at least one field to update.",
    });

export const adminUpdateUserSchema = z
    .object({
        name: z.string().trim().min(1).max(120).optional(),
        email: z.email("Enter a valid work email.").optional(),
        title: z.string().trim().max(120).nullable().optional(),
        bio: z.string().trim().max(500).nullable().optional(),
        department: z.string().trim().min(1).optional(),
        role: roleSchema.optional(),
        isAdmin: z.boolean().optional(),
        notifications: z.boolean().optional(),
        online: z.boolean().optional(),
        avatarColor: avatarToneSchema.optional(),
        avatarImage: z.string().nullable().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "Provide at least one field to update.",
    });

export const adminCreateDepartmentSchema = z.object({
    name: z.string().trim().min(1, "Enter a department name.").max(120),
    parent: z.string().trim().optional(),
});

export const assignDepartmentHeadSchema = z.object({
    department: z.string().trim().min(1, "Department is required."),
    userId: z.string().trim().min(1, "User is required."),
});

export const blobUploadKindSchema = z.enum(["avatar", "attachment"]).default("attachment");

export const messageFileInputSchema = z.object({
    id: z.string().min(1).optional(),
    name: z.string().min(1).max(255),
    size: z.number().int().positive(),
    type: z.string().max(255).default("application/octet-stream"),
    url: z.url().optional(),
    pathname: z.string().max(1024).optional(),
});

export const createMessageSchema = z
    .object({
        id: z.string().min(1, "Message ID is required."),
        senderId: z.string().min(1, "Sender is required."),
        recipientIds: z.array(z.string().min(1)).min(1, "Select at least one recipient."),
        body: z.string().max(5000).default(""),
        forwardedFromUserId: z.string().min(1).optional(),
        forwardedBody: z.string().max(5000).optional(),
        files: z.array(messageFileInputSchema).max(10).optional(),
    })
    .refine(
        (data) =>
            data.body.trim().length > 0 ||
            Boolean(data.files?.length) ||
            Boolean(data.forwardedBody),
        { message: "Message cannot be empty.", path: ["body"] },
    );

export const editMessageSchema = z.object({
    messageId: z.string().min(1).max(128),
    body: z.string().trim().max(5000),
});

export const markMessagesReadSchema = z.object({
    viewerId: z.string().min(1, "Viewer is required."),
    messageIds: z.array(z.string().min(1)),
});

export const pushSubscriptionSchema = z.object({
    endpoint: z.url("Invalid push endpoint."),
    keys: z.object({
        p256dh: z.string().min(1, "Missing p256dh key."),
        auth: z.string().min(1, "Missing auth key."),
    }),
});

export const pushUnsubscribeSchema = z.object({
    endpoint: z.url("Invalid push endpoint."),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;
export type AdminCreateUserInput = z.infer<typeof adminCreateUserSchema>;
export type AdminUpdateUserInput = z.infer<typeof adminUpdateUserSchema>;
export type CreateMessageInput = z.infer<typeof createMessageSchema>;
