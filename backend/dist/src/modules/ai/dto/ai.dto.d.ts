export declare class ChatHistoryItemDto {
    role: 'user' | 'model';
    text: string;
}
export declare class StylistChatDto {
    message: string;
    history?: ChatHistoryItemDto[];
    currentProductSlug?: string;
}
export declare enum FitPreference {
    SLIM = "SLIM",
    REGULAR = "REGULAR",
    OVERSIZED = "OVERSIZED"
}
export declare class SizeAdvisorDto {
    productSlug: string;
    heightCm: number;
    weightKg: number;
    fitPreference?: FitPreference;
    notes?: string;
}
