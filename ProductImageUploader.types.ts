import { ProductModel } from "@app/js/app.types";

export interface ProductImageUploaderProps {
    productModel: ProductModel;
}

export interface ProductImageUploaderRef {
    enabled: () => void;
    disabled: () => void;
}