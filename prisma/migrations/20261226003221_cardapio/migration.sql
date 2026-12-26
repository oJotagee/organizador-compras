-- CreateEnum
CREATE TYPE "Meal" AS ENUM ('BREAKFAST', 'LUNCH', 'SNACK', 'DINNER');

-- CreateEnum
CREATE TYPE "Allergen" AS ENUM ('MILK', 'GLUTEN', 'EGG', 'PEANUT', 'NUTS', 'SOY', 'FISH', 'SHELLFISH');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "RecipeSource" ADD VALUE 'CATALOG';
ALTER TYPE "RecipeSource" ADD VALUE 'AI';

-- AlterTable
ALTER TABLE "Recipe" ADD COLUMN     "inLibrary" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "meals" "Meal"[] DEFAULT ARRAY['LUNCH', 'DINNER']::"Meal"[],
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "photoCredit" TEXT;

-- AlterTable
ALTER TABLE "RecipePreparation" ADD COLUMN     "plannedMealId" TEXT;

-- CreateTable
CREATE TABLE "Preferences" (
    "id" TEXT NOT NULL,
    "cuisines" TEXT[],
    "allergies" "Allergen"[],
    "avoid" TEXT[],
    "people" INTEGER NOT NULL,
    "weekdays" INTEGER[],
    "meals" "Meal"[],
    "meats" JSONB NOT NULL,
    "appliances" TEXT[],
    "generatingAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomIngredient" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameKey" TEXT NOT NULL,
    "photoUrl" TEXT,
    "defaultUnit" "Unit",
    "contains" "Allergen"[],
    "containsChecked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "CustomIngredient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlannedMeal" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "meal" "Meal" NOT NULL,
    "servings" INTEGER NOT NULL,
    "pinned" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "recipeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "PlannedMeal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Preferences_userId_key" ON "Preferences"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "CustomIngredient_userId_nameKey_key" ON "CustomIngredient"("userId", "nameKey");

-- CreateIndex
CREATE INDEX "PlannedMeal_recipeId_idx" ON "PlannedMeal"("recipeId");

-- CreateIndex
CREATE UNIQUE INDEX "PlannedMeal_userId_date_meal_key" ON "PlannedMeal"("userId", "date", "meal");

-- CreateIndex
CREATE INDEX "RecipePreparation_plannedMealId_idx" ON "RecipePreparation"("plannedMealId");

-- AddForeignKey
ALTER TABLE "Preferences" ADD CONSTRAINT "Preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomIngredient" ADD CONSTRAINT "CustomIngredient_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecipePreparation" ADD CONSTRAINT "RecipePreparation_plannedMealId_fkey" FOREIGN KEY ("plannedMealId") REFERENCES "PlannedMeal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlannedMeal" ADD CONSTRAINT "PlannedMeal_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "Recipe"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlannedMeal" ADD CONSTRAINT "PlannedMeal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
