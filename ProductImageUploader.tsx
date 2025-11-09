import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { ProductImageUploaderProps, ProductImageUploaderRef } from "./ProductImageUploader.types";
import productUploadImageApi from "@app/js/services/api/productUploadImageApi";

type UploadState = 'idle' | 'uploading' | 'success' | 'error';

const ProductImageUploader = forwardRef<ProductImageUploaderRef, ProductImageUploaderProps>(({ productModel }, ref) => {
    const [isDisabled, setIsDisabled] = useState(false);
    const [uploadState, setUploadState] = useState<UploadState>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({
        enabled: () => {
            setIsDisabled(false);
            setUploadState('idle');
        },
        disabled: () => {
            setIsDisabled(true);
            setUploadState('idle');
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    }), []);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }

        setUploadState('uploading');
        setErrorMessage(null);
        setSuccessMessage(null);

        const formData = new FormData();
        formData.append('image', file);

        try {
            const result = await productUploadImageApi(productModel.id, formData);
            if (result.image) {
                setUploadState('success');
                setSuccessMessage(`Imagem "${result.image}" enviada com sucesso!`);
            } else {
                throw new Error(result.error || 'Ocorreu um erro desconhecido.');
            }
        } catch (error: any) {
            setUploadState('error');
            setErrorMessage(error.message || 'Falha no upload da imagem.');
        } finally {
            // Limpa o input para permitir o upload do mesmo arquivo novamente
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const renderFeedback = () => {
        switch (uploadState) {
            case 'uploading':
                return (
                    <div className="alert alert-light border d-flex align-items-center gap-2 mt-2 py-2">
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        Enviando imagem...
                    </div>
                );
            case 'success':
                return <div className="alert alert-success mt-2 py-2">{successMessage}</div>;
            case 'error':
                return <div className="alert alert-danger mt-2 py-2">{errorMessage}</div>;
            case 'idle':
            default:
                return null;
        }
    };

    return (
        <div className="card">
            <div className="card-body">
                <h6 className="card-title">Upload de Imagem</h6>
                <p className="card-text text-muted small">
                    Selecione uma imagem para o produto "{productModel.name}".
                </p>
                <div className="mb-3">
                    <input
                        ref={fileInputRef}
                        type="file"
                        className="form-control"
                        id={`imageUpload-${productModel.id}`}
                        accept="image/png, image/jpeg, image/jpg, image/webp, image/gif, image/svg+xml"
                        onChange={handleFileChange}
                        disabled={isDisabled || uploadState === 'uploading'}
                    />
                </div>
                {renderFeedback()}
                {isDisabled && (
                     <div className="alert alert-secondary mt-2 py-2">
                        O upload está desabilitado.
                    </div>
                )}
            </div>
        </div>
    );
});

ProductImageUploader.displayName = 'ProductImageUploader';

export default ProductImageUploader;