"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { BusinessProfileService } from "@/services/BusinessProfileService";
import { getOptionalFile, getStringValue, redirectWithError } from "@/app/actions/action-utils";

export async function updateBusinessProfileAction(formData: FormData) {
  const user = await requirePermission(PERMISSIONS.MANAGE_BUSINESS_PROFILE);
  try {
    await new BusinessProfileService().update(
      {
        businessName: getStringValue(formData, "businessName"),
        tagline: getStringValue(formData, "tagline"),
        address: getStringValue(formData, "address"),
        phone: getStringValue(formData, "phone"),
        email: getStringValue(formData, "email"),
        website: getStringValue(formData, "website"),
        taxNumber: getStringValue(formData, "taxNumber"),
        receiptFooter: getStringValue(formData, "receiptFooter"),
      },
      {
        logo: getOptionalFile(formData, "logo"),
        paymentQr: getOptionalFile(formData, "paymentQr"),
        stamp: getOptionalFile(formData, "stamp"),
      },
      user.id,
    );
  } catch (error) {
    redirectWithError("/business-profile/edit", error);
  }

  revalidatePath("/business-profile");
  redirect("/business-profile");
}
