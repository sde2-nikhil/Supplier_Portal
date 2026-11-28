import type {
  CatalogueItem,
  CatalogueListingInput,
  CatalogueStatus,
} from "@/features/catalogue/types";
import { CATALOGUE_MOCK } from "@/mock/catalogue.mock";

let catalogueRecords = CATALOGUE_MOCK.map((item) => ({ ...item }));

function mockResolve<T>(
  value: T,
  delayMs = 300,
  signal?: AbortSignal,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }

    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve(value);
    }, delayMs);

    const onAbort = () => {
      window.clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      reject(signal?.reason);
    };

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function validateListingInput(input: CatalogueListingInput): void {
  if (!input.sku.trim() || !input.name.trim()) {
    throw new Error("Supplier SKU and item or service name are required.");
  }

  if (!Number.isFinite(input.unitPrice) || input.unitPrice <= 0) {
    throw new Error("Enter a valid unit price greater than zero.");
  }

  if (!Number.isSafeInteger(input.moq) || input.moq < 1) {
    throw new Error("Minimum order quantity must be a positive whole number.");
  }

  if (
    input.leadTimeDays !== null &&
    (!Number.isSafeInteger(input.leadTimeDays) || input.leadTimeDays < 1)
  ) {
    throw new Error("Lead time must be a positive whole number of days.");
  }
}

function ensureUniqueSku(sku: string, exceptId?: string): void {
  const normalizedSku = sku.trim().toLocaleLowerCase();

  if (
    catalogueRecords.some(
      (item) =>
        item.id !== exceptId &&
        item.sku?.trim().toLocaleLowerCase() === normalizedSku,
    )
  ) {
    throw new Error("A listing with this supplier SKU already exists.");
  }
}

function nextId(): string {
  return `listing-${Date.now()}`;
}

export const catalogueService = {
  getListings(signal?: AbortSignal): Promise<CatalogueItem[]> {
    return mockResolve(
      catalogueRecords.map((item) => ({ ...item })),
      700,
      signal,
    );
  },

  async createListing(
    input: CatalogueListingInput,
    status: Extract<CatalogueStatus, "draft" | "under_review">,
  ): Promise<void> {
    validateListingInput(input);
    ensureUniqueSku(input.sku);

    await mockResolve(undefined);

    catalogueRecords = [
      {
        id: nextId(),
        ...input,
        sku: input.sku.trim(),
        name: input.name.trim(),
        status,
      },
      ...catalogueRecords,
    ];
  },

  async updateListing(
    id: string,
    input: CatalogueListingInput,
    status: Extract<CatalogueStatus, "draft" | "under_review">,
  ): Promise<void> {
    const index = catalogueRecords.findIndex((item) => item.id === id);

    if (index < 0) {
      throw new Error(
        "This listing could not be found. Refresh and try again.",
      );
    }

    validateListingInput(input);
    ensureUniqueSku(input.sku, id);

    await mockResolve(undefined);

    catalogueRecords = catalogueRecords.map((item) =>
      item.id === id
        ? {
            ...item,
            ...input,
            sku: input.sku.trim(),
            name: input.name.trim(),
            status,
          }
        : item,
    );
  },

  async importCatalogueSample(): Promise<void> {
    const sku = "DEMO-CABLE-01";
    ensureUniqueSku(sku);

    await mockResolve(undefined);
    catalogueRecords = [
      {
        id: nextId(),
        name: "Battery cable set",
        category: "Assembly materials",
        sku,
        unitPrice: 1250,
        currency: "INR",
        moq: 25,
        status: "draft",
        listingType: "goods",
      },
      ...catalogueRecords,
    ];
  },
};
