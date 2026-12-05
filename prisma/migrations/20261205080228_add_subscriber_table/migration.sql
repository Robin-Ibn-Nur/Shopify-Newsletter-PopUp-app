-- CreateTable
CREATE TABLE "Subscriber" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "shop" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "discountCode" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "Subscriber_shop_createdAt_idx" ON "Subscriber"("shop", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Subscriber_shop_email_key" ON "Subscriber"("shop", "email");
