import { z } from "zod";

export const roleSchema = z.enum([
    "TOP_HEAD",
    "DEPARTMENT_HEAD",
    "MEMBER",
    "ADMINISTRATOR",
]);

export const avatarToneSchema = z.enum(["lilac", "sand", "violet", "plum"]);

export const signInSchema = z.object({
    email: z.email("Enter a valid work email."),
    password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z.object({
    name: z.string().trim().min(1, "Enter your full name.").max(120),
    email: z.email("Enter a valid work email."),
    departmentId: z.string().trim().min(1, "Select your department."),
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
    image: z.url().nullable().optional(),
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
    departmentId: z.string().trim().min(1, "Select a department."),
    role: roleSchema.default("MEMBER"),
    notifications: z.boolean().default(true),
});

export const adminUpdateUserSchema = adminCreateUserSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    { message: "Provide at least one field to update." },
);

export const blobUploadKindSchema = z.enum(["avatar", "attachment"]).default("attachment");

export const createMessageSchema = z
    .object({
        recipientIds: z.array(z.string().min(1)).min(1, "Select at least one recipient."),
        body: z.string().trim().max(5000).default(""),
        forwardedFromUserId: z.string().min(1).optional(),
        forwardedBody: z.string().max(5000).optional(),
        attachmentIds: z.array(z.string().min(1)).optional(),
    })
    .refine(
        (data) => data.body.length > 0 || Boolean(data.attachmentIds?.length) || Boolean(data.forwardedBody),
        { message: "Message cannot be empty.", path: ["body"] },
    );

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
