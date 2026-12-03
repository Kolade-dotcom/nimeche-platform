import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { requireMember } from "@/lib/member/session";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";

async function save(form: FormData) {
  "use server";
  const member = await requireMember();
  const where = { memberId: member.id };
  if (form.get("action") === "remove") {
    await db.birthdayPreference.deleteMany({ where });
  } else {
    const month = Number(form.get("month")),
      day = Number(form.get("day"));
    const date = new Date(Date.UTC(2000, month - 1, day));
    if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day)
      redirect("/me/profile/birthday?status=date");
    const publicGreeting = form.get("public") === "yes";
    let photo: Uint8Array<ArrayBuffer> | null | undefined =
      publicGreeting && !form.has("removePhoto") ? undefined : null;
    const file = form.get("photo");
    if (publicGreeting && file instanceof File && file.size) {
      if (
        file.size > 750000 ||
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      )
        redirect("/me/profile/birthday?status=photo");
      try {
        const image = sharp(Buffer.from(await file.arrayBuffer()), {
          limitInputPixels: 32000000,
        });
        if (!["jpeg", "png", "webp"].includes((await image.metadata()).format ?? ""))
          throw Error();
        photo = new Uint8Array(
          await image
            .rotate()
            .resize({ width: 600, height: 600, fit: "inside", withoutEnlargement: true })
            .jpeg({ quality: 80 })
            .toBuffer()
        );
      } catch {
        redirect("/me/profile/birthday?status=photo");
      }
    }
    const data = { month, day, publicGreeting, photo };
    await db.birthdayPreference.upsert({
      where,
      create: { ...where, ...data },
      update: data,
    });
  }
  revalidatePath("/me");
  redirect("/me/profile/birthday?status=saved");
}

export default async function Birthday({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const member = await requireMember();
  const pref = await db.birthdayPreference.findUnique({
    where: { memberId: member.id },
    select: { month: true, day: true, publicGreeting: true },
  });
  const status = (await searchParams).status;
  return (
    <section className="max-w-lg space-y-4">
      <h1 className="font-heading text-3xl font-bold">Birthday wishes</h1>
      <p>
        Choose how the chapter celebrates your birthday. Only the day and month are
        needed.
      </p>
      {status && (
        <p role="status">
          {status === "saved"
            ? "Preferences saved."
            : status === "photo"
              ? "Choose a JPEG, PNG or WebP under 750 KB."
              : "Choose a valid day and month."}
        </p>
      )}
      <form className="grid gap-4" action={save}>
        <label>
          Month
          <select
            required
            className="bg-background block w-full rounded border p-2"
            name="month"
            defaultValue={pref?.month ?? ""}
          >
            <option value="">Choose month</option>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>
                {new Date(2000, i, 1).toLocaleString("en-GB", { month: "long" })}
              </option>
            ))}
          </select>
        </label>
        <label>
          Day
          <input
            className="block w-full rounded border p-2"
            name="day"
            type="number"
            required
            min="1"
            max="31"
            defaultValue={pref?.day}
          />
        </label>
        <label>
          <input
            type="checkbox"
            name="public"
            value="yes"
            defaultChecked={pref?.publicGreeting}
          />{" "}
          I allow the chapter to post my birthday greeting and optional photo on WhatsApp.
        </label>
        <p className="text-sm">
          Leave unchecked for a private greeting on your dashboard.
        </p>
        <label>
          Optional photo for your public greeting (under 750 KB)
          <input
            className="block max-w-full"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            name="photo"
          />
        </label>
        {pref?.publicGreeting && (
          <label>
            <input type="checkbox" name="removePhoto" /> Remove my saved photo
          </label>
        )}
        <Button>Save preferences</Button>
        {pref && (
          <Button variant="outline" name="action" value="remove" formNoValidate>
            Delete birthday and photo
          </Button>
        )}
      </form>
    </section>
  );
}
