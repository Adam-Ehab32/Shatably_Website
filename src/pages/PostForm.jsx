import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus } from "lucide-react";
import { Button, FileDrop, IconButton, Input, Loadable, PageHead, Panel, Select, Textarea, TradePicker } from "@/components/ui";
import { PostFormSkeleton } from "@/components/skeletons";
import { api } from "@/lib/api";
import { LIMITS } from "@/lib/format";
import { useAuth } from "@/lib/auth";
import { useAction, useForm, useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { PROPERTY_TYPES, tradeLabel } from "@/lib/labels";

export function NewPost() {
  return <PostForm />;
}

export function EditPost() {
  const { postId } = useParams();
  const query = useQuery({ queryKey: ["posts", postId], queryFn: () => api.posts.get(postId) });
  return <Loadable query={query} skeleton={<PostFormSkeleton editing />}>{({ post }) => <PostForm post={post} />}</Loadable>;
}

function PostForm({ post }) {
  const { t } = useLang();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [photos, setPhotos] = useState([]);
  const form = useForm({
    title: post?.title ?? "",
    description: post?.description ?? "",
    property_type: post?.property_type ?? "Apartment",
    property_space: post?.property_space ?? "",
    location: post?.location ?? [user.area, user.city].filter(Boolean).join(", "),
    budget: post?.budget ?? "",
    trades: post?.trades ?? [],
  });
  const { trades } = form.values;
  const title = post ? t("Edit job", "تعديل المشروع") : t("Post a job", "أضف مشروعًا");
  useTitle(title);

  const save = useAction(
    () => {
      const { budget, ...rest } = form.values;
      // The API can't clear a budget, only set one, so an empty box is left out
      const body = { ...rest, ...(budget === "" ? {} : { budget: Number(budget) }) };
      return post ? api.posts.update(post.post_id, body) : api.posts.create(body, photos);
    },
    {
      success: post ? t("Changes saved", "تم حفظ التعديلات") : t("Your job is live", "تم نشر مشروعك"),
      onSuccess: (saved) => navigate(`/posts/${saved.post_id}`, { replace: true, viewTransition: true }),
      onError: form.takeErrors,
    }
  );

  const submit = (e) => {
    e.preventDefault();
    if (trades.length === 0) return form.setErrors({ trades: t("Choose at least one trade", "اختر تخصصًا واحدًا على الأقل") });
    save.mutate();
  };
  const pickTrades = (codes) => form.set("trades", codes.map((type) => trades.find((x) => x.type === type) ?? { type, count: 1 }));
  const setCount = (type, count) => form.set("trades", trades.map((x) => (x.type === type ? { ...x, count: Math.min(50, Math.max(1, count)) } : x)));
  const knownType = form.values.property_type in PROPERTY_TYPES;

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-6">
      <PageHead back={post ? [`/posts/${post.post_id}`] : ["/posts"]} title={title} />

      <Panel className="space-y-6">
        <Input label={t("What needs doing?", "ما المطلوب تنفيذه؟")} placeholder={t("Repaint a three-bedroom apartment", "إعادة دهان شقة ثلاث غرف")} required maxLength={150} dir="auto" {...form.bind("title")} />
        <Textarea label={t("Details", "التفاصيل")} hint={t("Current condition, materials you prefer, when people can come", "الحالة الحالية، الخامات المفضلة، والمواعيد المناسبة")} optional rows={5} maxLength={5000} {...form.bind("description")} />
      </Panel>

      <Panel>
        <h2 className="text-lg">{t("Who do you need?", "من تحتاج؟")}</h2>
        <p className="mb-5 text-sm text-ink-2">{t("Choose every trade the job needs, then how many people.", "اختر كل التخصصات المطلوبة، ثم عدد الأشخاص.")}</p>
        <TradePicker value={trades.map((x) => x.type)} onChange={pickTrades} error={form.errors.trades} />
        {trades.length > 0 && (
          <ul className="mt-6 divide-y divide-line border-t border-line">
            {trades.map(({ type, count }) => (
              <li key={type} className="flex animate-fade items-center justify-between gap-4 py-2">
                <span>{tradeLabel(type, t)}</span>
                <span className="flex items-center gap-1">
                  <IconButton label={t("Fewer", "أقل")} disabled={count <= 1} className="disabled:opacity-30" onClick={() => setCount(type, count - 1)}><Minus size={16} /></IconButton>
                  <span className="w-7 text-center font-medium" aria-live="polite">{count}</span>
                  <IconButton label={t("More", "أكثر")} onClick={() => setCount(type, count + 1)}><Plus size={16} /></IconButton>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel className="grid gap-6 sm:grid-cols-2">
        <Select label={t("Property", "نوع العقار")} {...form.bind("property_type")}>
          {!knownType && <option value={form.values.property_type}>{form.values.property_type}</option>}
          {Object.entries(PROPERTY_TYPES).map(([en, ar]) => <option key={en} value={en}>{t(en, ar)}</option>)}
        </Select>
        <Input label={t("Size", "المساحة")} placeholder={t("140 m²", "140 م²")} optional maxLength={50} dir="auto" {...form.bind("property_space")} />
        <Input label={t("Location", "الموقع")} hint={t("Area and city. Keep the exact address for your messages.", "المنطقة والمدينة. اترك العنوان الدقيق للرسائل.")} required maxLength={200} dir="auto" {...form.bind("location")} />
        <Input label={t("Budget (EGP)", "الميزانية (ج.م)")} hint={t("Leave empty to let offers set the price, or set 500 to 500,000", "اتركها فارغة لتحدد العروض السعر، أو حدد من 500 إلى 500,000")} optional type="number" min={LIMITS.BUDGET_MIN} max={LIMITS.BUDGET_MAX} step="0.01" dir="ltr" {...form.bind("budget")} />
      </Panel>

      {!post && (
        <Panel>
          <h2 className="mb-4 text-lg">{t("Photos", "الصور")}</h2>
          <FileDrop files={photos} onChange={setPhotos} max={10} label={t("Add photos of the space", "أضف صورًا للمكان")} />
        </Panel>
      )}

      <div className="flex justify-end"><Button type="submit" busy={save.isPending}>{post ? t("Save changes", "حفظ التعديلات") : t("Publish job", "نشر المشروع")}</Button></div>
    </form>
  );
}
