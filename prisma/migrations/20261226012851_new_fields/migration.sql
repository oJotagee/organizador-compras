-- CreateEnum
CREATE TYPE "Market" AS ENUM ('TENDA', 'SWIFT', 'COFESA');

-- CreateEnum
CREATE TYPE "PriceSource" AS ENUM ('AUTO', 'PASTE', 'MANUAL');

-- AlterTable
ALTER TABLE "Preferences" ADD COLUMN     "cep" TEXT,
ADD COLUMN     "drinks" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "markets" "Market"[] DEFAULT ARRAY['TENDA', 'SWIFT', 'COFESA']::"Market"[],
ADD COLUMN     "swiftRegion" TEXT,
ADD COLUMN     "weeklyBudget" INTEGER;

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "market" "Market" NOT NULL,
    "externalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "packValue" DECIMAL(12,3),
    "packUnit" "Unit",
    "cents" INTEGER NOT NULL,
    "source" "PriceSource" NOT NULL,
    "photoUrl" TEXT,
    "url" TEXT,
    "available" BOOLEAN NOT NULL DEFAULT true,
    "checkedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductChoice" (
    "id" TEXT NOT NULL,
    "itemKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "productId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "ProductChoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PriceSearch" (
    "id" TEXT NOT NULL,
    "itemKey" TEXT NOT NULL,
    "market" "Market" NOT NULL,
    "searchedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "PriceSearch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PriceRun" (
    "id" TEXT NOT NULL,
    "finishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "report" JSONB NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "PriceRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShoppingItem" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ingredientKey" TEXT,
    "quantity" DECIMAL(12,3),
    "unit" "Unit",
    "quantityText" TEXT,
    "isExtra" BOOLEAN NOT NULL,
    "countsPacks" BOOLEAN NOT NULL DEFAULT false,
    "submissionId" TEXT NOT NULL,
    "boughtAt" TIMESTAMP(3),
    "boughtQuantity" DECIMAL(12,3),
    "boughtUnit" "Unit",
    "cents" INTEGER,
    "pantryItemId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "ShoppingItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Product_userId_market_externalId_key" ON "Product"("userId", "market", "externalId");

-- CreateIndex
CREATE INDEX "ProductChoice_productId_idx" ON "ProductChoice"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductChoice_userId_itemKey_key" ON "ProductChoice"("userId", "itemKey");

-- CreateIndex
CREATE UNIQUE INDEX "PriceSearch_userId_itemKey_market_key" ON "PriceSearch"("userId", "itemKey", "market");

-- CreateIndex
CREATE INDEX "PriceRun_userId_finishedAt_idx" ON "PriceRun"("userId", "finishedAt");

-- CreateIndex
CREATE INDEX "ShoppingItem_userId_boughtAt_idx" ON "ShoppingItem"("userId", "boughtAt");

-- CreateIndex
CREATE UNIQUE INDEX "ShoppingItem_userId_submissionId_key" ON "ShoppingItem"("userId", "submissionId");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductChoice" ADD CONSTRAINT "ProductChoice_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductChoice" ADD CONSTRAINT "ProductChoice_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PriceSearch" ADD CONSTRAINT "PriceSearch_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PriceRun" ADD CONSTRAINT "PriceRun_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShoppingItem" ADD CONSTRAINT "ShoppingItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
