import { getCookie } from "../cookie";

export default async function productUploadImageApi(productId: number, formData: FormData): Promise<{ image?: string, error?: string }> {
    try {
        const response = await fetch(`/api/products/${productId}/image`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getCookie('token')}`,
            },
            body: formData,
        });

        return await response.json();

    } catch (e) {
        return { error: 'Não foi possível conectar à API.' };
    }
}