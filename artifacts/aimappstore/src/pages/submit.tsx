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
import { useLocation, Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Upload, Rocket, HelpCircle, LogIn } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@clerk/react";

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
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md">
            <LogIn className="w-16 h-16 mx-auto mb-4 text-primary" />
            <h1 className="text-3xl font-display font-black mb-2">Sign In Required</h1>
            <p className="font-mono text-muted-foreground mb-6">You need to sign in to submit a tool to the marketplace.</p>
            <Button asChild className="rounded-none border-2 border-black font-bold">
              <Link href="/sign-in#/submit">Sign In</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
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
      
      <main className="flex-1 bg-muted py-12">
        <div className="container mx-auto px-4 max-w-3xl">
          
          <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary border-4 border-black mb-4 transform -rotate-6">
              <Rocket className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-4xl font-display font-black uppercase tracking-tight">Submit Your Tool</h1>
            <p className="font-mono text-muted-foreground mt-2">Share your creation with the hacker collective.</p>
          </div>

          <div className="bg-card border-4 border-black p-6 md:p-10 shadow-sm relative">
            <div className="absolute top-0 right-0 w-16 h-16 border-b-4 border-l-4 border-black bg-accent flex items-center justify-center transform translate-x-4 -translate-y-4">
              <span className="font-black text-xl font-display">#1</span>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                <div className="space-y-6">
                  <h3 className="font-display font-bold text-xl border-b-2 border-black pb-2">The Basics</h3>
                  
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold font-mono">Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. SupaAgent v2" className="rounded-none border-2 border-black h-12" {...field} />
                        </FormControl>
                        <FormMessage className="font-mono text-xs" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold font-mono flex items-center gap-1">
                          Short Description
                          <Tooltip>
                            <TooltipTrigger type="button"><HelpCircle className="w-4 h-4 text-muted-foreground" /></TooltipTrigger>
                            <TooltipContent>Appears on the listing card. Max 300 chars.</TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <FormControl>
                          <Textarea placeholder="What does it do in one sentence?" className="rounded-none border-2 border-black resize-none" {...field} />
                        </FormControl>
                        <FormMessage className="font-mono text-xs" />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="categorySlug"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold font-mono">Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="rounded-none border-2 border-black h-12">
                                <SelectValue placeholder="Select a category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-none border-2 border-black">
                              {categories?.map((category) => (
                                <SelectItem key={category.slug} value={category.slug}>
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage className="font-mono text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="tags"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold font-mono">Tags (comma separated)</FormLabel>
                          <FormControl>
                            <Input placeholder="react, agent, automation" className="rounded-none border-2 border-black h-12" {...field} value={Array.isArray(field.value) ? field.value.join(", ") : field.value} />
                          </FormControl>
                          <FormMessage className="font-mono text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="font-display font-bold text-xl border-b-2 border-black pb-2">Details</h3>

                  <FormField
                    control={form.control}
                    name="longDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold font-mono">Long Description (Optional)</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Detailed explanation, features, installation instructions..." className="rounded-none border-2 border-black min-h-[200px]" {...field} />
                        </FormControl>
                        <FormMessage className="font-mono text-xs" />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="demoUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold font-mono">Demo URL (Optional)</FormLabel>
                          <FormControl>
                            <Input type="url" placeholder="https://" className="rounded-none border-2 border-black h-12" {...field} />
                          </FormControl>
                          <FormMessage className="font-mono text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="repoUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold font-mono">Repo URL (Optional)</FormLabel>
                          <FormControl>
                            <Input type="url" placeholder="https://github.com/..." className="rounded-none border-2 border-black h-12" {...field} />
                          </FormControl>
                          <FormMessage className="font-mono text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold font-mono">Hero Image URL (Optional)</FormLabel>
                        <FormControl>
                          <Input type="url" placeholder="https://" className="rounded-none border-2 border-black h-12" {...field} />
                        </FormControl>
                        <FormDescription className="font-mono text-xs">Direct link to an image to use as the card hero.</FormDescription>
                        <FormMessage className="font-mono text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-6">
                  <h3 className="font-display font-bold text-xl border-b-2 border-black pb-2">Pricing</h3>

                  <div className="bg-accent p-6 border-2 border-black flex flex-col gap-4">
                    <FormField
                      control={form.control}
                      name="isFree"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg p-4 bg-white border-2 border-black">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base font-bold font-mono text-black">
                              Open Source / Free
                            </FormLabel>
                            <FormDescription className="font-mono text-xs">
                              Anyone can download and use this for free.
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              className="data-[state=checked]:bg-primary"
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
                            <FormLabel className="font-bold font-mono">Price (USD)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold">$</span>
                                <Input type="number" step="0.01" min="0.01" placeholder="49.99" className="rounded-none border-2 border-black h-12 pl-8 font-mono font-bold text-lg" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage className="font-mono text-xs" />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>
                </div>

                <Button 
                  type="submit" 
                  size="lg" 
                  disabled={createListing.isPending}
                  className="w-full h-16 rounded-none border-4 border-black font-black font-display text-2xl uppercase tracking-widest hover:translate-y-1 hover:shadow-none transition-all shadow-[4px_4px_0px_0px_#000]"
                >
                  {createListing.isPending ? "Submitting..." : (
                    <>Submit Tool <Upload className="ml-2 w-6 h-6" /></>
                  )}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
