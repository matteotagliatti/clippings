import { CircleHelpIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="space-y-1.5">
      <h3 className="text-sm font-medium">{title}</h3>
      <div className="text-sm text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_strong]:font-medium [&_strong]:text-foreground">
        {children}
      </div>
    </section>
  )
}

export function HelpDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Help">
          <CircleHelpIcon />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Help</DialogTitle>
          <DialogDescription>
            Clippings reads your e-reader’s highlights entirely in the browser.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="files">
          <TabsList className="w-full">
            <TabsTrigger value="files">Files</TabsTrigger>
            <TabsTrigger value="notion">Notion</TabsTrigger>
            <TabsTrigger value="hardcover">Hardcover</TabsTrigger>
          </TabsList>
          <ScrollArea className="mt-2 h-80 pr-3">
            <TabsContent value="files" className="space-y-5">
              <Section title="Kobo">
                <p>
                  Connect your Kobo by USB and open the hidden{" "}
                  <strong>.kobo</strong> folder. The file you need is{" "}
                  <strong>KoboReader.sqlite</strong>.
                </p>
              </Section>
              <Section title="Kindle">
                <p>
                  Connect your Kindle by USB and open the{" "}
                  <strong>documents</strong> folder. The file you need is{" "}
                  <strong>My Clippings.txt</strong>.
                </p>
              </Section>
              <Section title="KOReader">
                <p>
                  Export your highlights in the <strong>My Clippings</strong>{" "}
                  format, then open the resulting <strong>.txt</strong> file.
                </p>
              </Section>
              <Section title="Privacy">
                <p>
                  Files are parsed locally and the result is kept in this
                  browser’s local storage so it survives a reload. Use the{" "}
                  <strong>×</strong> next to the file name in the top bar to
                  close the file and clear it.
                </p>
              </Section>
            </TabsContent>

            <TabsContent value="notion" className="space-y-5">
              <Section title="1. Create an integration">
                <ol>
                  <li>
                    Open{" "}
                    <a
                      href="https://www.notion.so/profile/integrations"
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      Notion integrations
                    </a>{" "}
                    and click <strong>New integration</strong>.
                  </li>
                  <li>Name it and pick the workspace to use.</li>
                  <li>
                    Copy the <strong>Internal Integration Secret</strong>.
                  </li>
                </ol>
              </Section>
              <Section title="2. Connect it to a page">
                <ol>
                  <li>
                    Open the Notion page that should hold your highlights.
                  </li>
                  <li>
                    Click <strong>•••</strong> → <strong>Connections</strong>{" "}
                    and add your integration.
                  </li>
                </ol>
              </Section>
              <Section title="3. Send">
                <p>
                  Paste the secret and the page URL (or its ID) into the{" "}
                  <strong>Send to → Notion</strong> dialog. Each book becomes a
                  sub-page with one quote block per highlight.
                </p>
              </Section>
            </TabsContent>

            <TabsContent value="hardcover" className="space-y-5">
              <Section title="1. Get your API key">
                <p>
                  Copy it from{" "}
                  <a
                    href="https://hardcover.app/account/api"
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    your Hardcover API settings
                  </a>
                  . Pasting it with or without the “Bearer” prefix both work.
                </p>
              </Section>
              <Section title="2. Find the book">
                <p>
                  Adjust the title and author if needed, click{" "}
                  <strong>Search</strong>, and pick the right result.
                </p>
              </Section>
              <Section title="3. Upload">
                <p>
                  Click <strong>Upload</strong> to post this book’s highlights
                  as quotes, or tick <strong>Send all</strong> to upload every
                  book using its top match.
                </p>
              </Section>
              <Section title="Duplicates">
                <p>
                  Highlights uploaded from this browser are remembered and
                  skipped next time. Quotes already on Hardcover from elsewhere
                  can’t be detected.
                </p>
              </Section>
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
