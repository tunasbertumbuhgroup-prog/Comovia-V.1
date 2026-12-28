export type ThreeDProviderId = 'meshy' | 'tripo' | 'rodin';
export type ThreeDGenerationMode = 'text-to-3d' | 'image-to-3d';
export type NormalizedTaskStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'unknown';
export interface ThreeDGenerationInput { mode: ThreeDGenerationMode; prompt?: string; imageUrl?: string; requestId?: string; }
export interface ProviderTaskReference { provider: ThreeDProviderId; taskId: string; secondaryId?: string; }
export interface NormalizedThreeDTask { provider: ThreeDProviderId; taskId: string; status: NormalizedTaskStatus; rawStatus?: string; progress?: number; glbUrl?: string; previewUrl?: string; error?: string; }
export interface ThreeDProvider { readonly id: ThreeDProviderId; create(input: ThreeDGenerationInput): Promise<ProviderTaskReference>; get(reference: ProviderTaskReference): Promise<NormalizedThreeDTask>; }
