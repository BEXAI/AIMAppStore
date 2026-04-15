import { useCreateListing, useGetCategories } from "@workspace/api-client-react";
import { Navbar, Footer } from "@/components/layout";
import { SeoHead } from "@/components/seo-head";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useLocation, Redirect } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Upload, Rocket, HelpCircle, Bot, TrendingUp, Sparkles, MessageSquare, Search, Database, Globe, Code, LineChart, PenTool, BarChart3, Terminal, GitBranch, Scale, ChevronRight, type LucideIcon } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@clerk/react";

const iconMap: Record<string, LucideIcon> = {
  Bot, TrendingUp, Sparkles, MessageSquare, Search, Database, Globe,
  Code, LineChart, PenTool, BarChart3, Terminal, GitBranch, Scale,
};

const formSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  description: z.string().min(10, "Description must be at least 10 characters").max(300),
  longDescription: z.string().optional(),
  categorySlug: z.string().min(1, "Category is required"),
  tags: z.string(),
  isFree: z.boolean(),
  price: z.coerce.number().min(0).optional().or(z.literal("")),
  demoUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  repoUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
}).refine(data => {
  if (!data.isFree && (!data.price || Number(data.price) <= 0)) {
    return false;
  }
  return true;
}, {
  message: "Price is required if the tool is not free",
  path: ["price"]
});

type FormValues = z.infer<typeof formSchema>;

export default function Submit() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isSignedIn, isLoaded } = useAuth();
  const { data: categories } = useGetCategories();
  const createListing = useCreateListing();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      longDescription: "",
      categorySlug: "",
      tags: "",
      isFree: true,
      price: "",
      demoUrl: "",
      repoUrl: "",
      imageUrl: "",
    },
  });

  const isFree = form.watch("isFree");

  if (isLoaded && !isSignedIn) {
    return <Redirect to="/sign-in?redirect_url=/submit" />;
  }

  const onSubmit = (values: FormValues) => {
    createListing.mutate({
      data: {
        ...values,
        price: values.isFree ? null : Number(values.price),
        demoUrl: values.demoUrl || null,
        repoUrl: values.repoUrl || null,
        imageUrl: values.imageUrl || null,
        tags: typeof values.tags === "string" ? values.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
        longDescription: values.longDescription || null
      }
    }, {
      onSuccess: (newListing) => {
        toast({
          title: "Tool Submitted Successfully",
          description: "Your tool is now live on the marketplace.",
        });
        setLocation(`/listing/${newListing.id}`);
      },
      onError: (err: unknown) => {
        const message = err instanceof Error ? err.message : "An unexpected error occurred.";
        toast({
          variant: "destructive",
          title: "Failed to submit",
          description: message,
        });
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead title="Submit a Tool" description="Submit your AI agent, bot, or tool to the AIMAPPSTORE marketplace." path="/submit" />
      <Navbar />

      <main className="flex-1 py-10 md:py-16" style={{ background: "linear-gradient(180deg, #f5f3f0 0%, #eae6e1 100%)" }}>
        <div className="container mx-auto px-4 max-w-2xl">

          <div className="mb-10 text-center">
            <div
              className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
              style={{ background: "#7a3b2e" }}
            >
              <Rocket className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-black tracking-tight" style={{ color: "#2d2420" }}>
              Submit Your Tool
            </h1>
            <p className="text-sm mt-2" style={{ color: "#8a7e76" }}>
              Share your AI creation with the community.
            </p>
          </div>

          <div
            className="rounded-2xl shadow-lg border overflow-hidden"
            style={{ background: "#ffffff", borderColor: "#e0d8d0" }}
          >
            <div
              className="px-6 md:px-8 py-5 border-b flex items-center gap-2"
              style={{ background: "#faf8f6", borderColor: "#e0d8d0" }}
            >
              <div className="w-2 h-2 rounded-full" style={{ background: "#7a3b2e" }} />
              <span className="font-display font-bold text-sm uppercase tracking-wider" style={{ color: "#5c4a3f" }}>
                New Listing
              </span>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="px-6 md:px-8 py-8 space-y-8">

                <section className="space-y-5">
                  <div className="flex items-center gap-2 pb-2 border-b" style={{ borderColor: "#e8e2dc" }}>
                    <ChevronRight className="w-4 h-4" style={{ color: "#7a3b2e" }} />
                    <h3 className="font-display font-bold text-base" style={{ color: "#3d322b" }}>The Basics</h3>
                  </div>

                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold" style={{ color: "#4a3f37" }}>Title</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. SupaAgent v2"
                            className="h-11 rounded-lg border focus:ring-2 focus:ring-offset-0"
                            style={{ borderColor: "#d4ccc4", background: "#faf8f6" }}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold flex items-center gap-1" style={{ color: "#4a3f37" }}>
                          Short Description
                          <Tooltip>
                            <TooltipTrigger type="button"><HelpCircle className="w-3.5 h-3.5" style={{ color: "#b0a59a" }} /></TooltipTrigger>
                            <TooltipContent className="text-xs">Appears on the listing card. Max 300 chars.</TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="What does it do in one sentence?"
                            className="rounded-lg border resize-none min-h-[80px] focus:ring-2 focus:ring-offset-0"
                            style={{ borderColor: "#d4ccc4", background: "#faf8f6" }}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FormField
                      control={form.control}
                      name="categorySlug"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-semibold" style={{ color: "#4a3f37" }}>Category</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger
                                className="h-11 rounded-lg border focus:ring-2 focus:ring-offset-0"
                                style={{ borderColor: "#d4ccc4", background: "#faf8f6" }}
                              >
                                <SelectValue placeholder="Select a category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent
                              className="rounded-lg border shadow-lg max-h-[300px]"
                              style={{ borderColor: "#d4ccc4", background: "#ffffff" }}
                            >
                              {categories?.map((category) => {
                                const Icon = iconMap[category.icon] || Bot;
                                return (
                                  <SelectItem
                                    key={category.slug}
                                    value={category.slug}
                                    className="rounded-md cursor-pointer"
                                  >
                                    <span className="flex items-center gap-2">
                                      <Icon className="w-4 h-4 shrink-0" style={{ color: "#7a3b2e" }} />
                                      {category.name}
                                    </span>
                                  </SelectItem>
                                );
                              })}
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="tags"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-semibold" style={{ color: "#4a3f37" }}>Tags (comma separated)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="react, agent, automation"
                              className="h-11 rounded-lg border focus:ring-2 focus:ring-offset-0"
                              style={{ borderColor: "#d4ccc4", background: "#faf8f6" }}
                              {...field}
                              value={Array.isArray(field.value) ? field.value.join(", ") : field.value}
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>
                </section>

                <section className="space-y-5">
                  <div className="flex items-center gap-2 pb-2 border-b" style={{ borderColor: "#e8e2dc" }}>
                    <ChevronRight className="w-4 h-4" style={{ color: "#7a3b2e" }} />
                    <h3 className="font-display font-bold text-base" style={{ color: "#3d322b" }}>Details</h3>
                  </div>

                  <FormField
                    control={form.control}
                    name="longDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold" style={{ color: "#4a3f37" }}>Long Description (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Detailed explanation, features, installation instructions..."
                            className="rounded-lg border min-h-[160px] focus:ring-2 focus:ring-offset-0"
                            style={{ borderColor: "#d4ccc4", background: "#faf8f6" }}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FormField
                      control={form.control}
                      name="demoUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-semibold" style={{ color: "#4a3f37" }}>Demo URL (Optional)</FormLabel>
                          <FormControl>
                            <Input
                              type="url"
                              placeholder="https://"
                              className="h-11 rounded-lg border focus:ring-2 focus:ring-offset-0"
                              style={{ borderColor: "#d4ccc4", background: "#faf8f6" }}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="repoUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-semibold" style={{ color: "#4a3f37" }}>Repo URL (Optional)</FormLabel>
                          <FormControl>
                            <Input
                              type="url"
                              placeholder="https://github.com/..."
                              className="h-11 rounded-lg border focus:ring-2 focus:ring-offset-0"
                              style={{ borderColor: "#d4ccc4", background: "#faf8f6" }}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold" style={{ color: "#4a3f37" }}>Hero Image URL (Optional)</FormLabel>
                        <FormControl>
                          <Input
                            type="url"
                            placeholder="https://"
                            className="h-11 rounded-lg border focus:ring-2 focus:ring-offset-0"
                            style={{ borderColor: "#d4ccc4", background: "#faf8f6" }}
                            {...field}
                          />
                        </FormControl>
                        <FormDescription className="text-xs" style={{ color: "#a09689" }}>
                          Direct link to an image to use as the card hero.
                        </FormDescription>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </section>

                <section className="space-y-5">
                  <div className="flex items-center gap-2 pb-2 border-b" style={{ borderColor: "#e8e2dc" }}>
                    <ChevronRight className="w-4 h-4" style={{ color: "#7a3b2e" }} />
                    <h3 className="font-display font-bold text-base" style={{ color: "#3d322b" }}>Pricing</h3>
                  </div>

                  <div
                    className="rounded-xl p-5 space-y-4"
                    style={{ background: "#f7f4f1", border: "1px solid #e0d8d0" }}
                  >
                    <FormField
                      control={form.control}
                      name="isFree"
                      render={({ field }) => (
                        <FormItem
                          className="flex flex-row items-center justify-between rounded-lg p-4"
                          style={{ background: "#ffffff", border: "1px solid #e0d8d0" }}
                        >
                          <div className="space-y-0.5">
                            <FormLabel className="text-sm font-bold" style={{ color: "#3d322b" }}>
                              Open Source / Free
                            </FormLabel>
                            <FormDescription className="text-xs" style={{ color: "#a09689" }}>
                              Anyone can download and use this for free.
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    {!isFree && (
                      <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-semibold" style={{ color: "#4a3f37" }}>Price (USD)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold" style={{ color: "#7a3b2e" }}>$</span>
                                <Input
                                  type="number"
                                  step="0.01"
                                  min="0.01"
                                  placeholder="49.99"
                                  className="h-11 rounded-lg border pl-8 font-semibold text-lg focus:ring-2 focus:ring-offset-0"
                                  style={{ borderColor: "#d4ccc4", background: "#ffffff" }}
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage className="text-xs" />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>
                </section>

                <Button
                  type="submit"
                  size="lg"
                  disabled={createListing.isPending}
                  className="w-full h-14 rounded-xl font-display font-bold text-lg uppercase tracking-wider text-white transition-all hover:opacity-90 disabled:opacity-60"
                  style={{ background: "#7a3b2e", boxShadow: "0 4px 14px rgba(122, 59, 46, 0.3)" }}
                >
                  {createListing.isPending ? "Submitting..." : (
                    <>Submit Tool <Upload className="ml-2 w-5 h-5" /></>
                  )}
                </Button>
              </form>
            </Form>
          </div>

          <p className="text-center text-xs mt-6" style={{ color: "#a09689" }}>
            By submitting, you agree to our community guidelines and terms of use.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
