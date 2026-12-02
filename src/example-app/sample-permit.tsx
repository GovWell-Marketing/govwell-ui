import { useState, type ComponentType, type ReactNode } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Eye,
  FileText,
  Mail,
  MapPin,
  MoreVertical,
  Pencil,
  Phone,
  Plus,
  Upload,
  User,
  Workflow as WorkflowIcon,
} from 'lucide-react';
import { toast } from 'sonner';

import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from '@/components/ui/attachment';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from '@/components/ui/description-list';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { EventLog, EventLogItem } from '@/components/ui/event-log';
import { Stat, StatLabel, StatValue } from '@/components/ui/stat';
import { StatusBadge } from '@/components/ui/status-badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { HourglassIcon, recordTypeIcon } from './icons';
import { Page } from './pages';

// A sample residential building permit, laid out like the real record page in
// GovWell: tabs over the applicant, related records, units and the overview,
// and a column with the record's status and its workflow (two Plan Review
// steps). Everything follows the GovWell UI guidelines: GT Standard, token
// colours, square panels, 6px buttons (the main action Soft Black, Gold
// Standard on hover). Every button does something: most say so in a toast,
// "View all units" and "Go to Inspections tab" switch tabs, and "Create new
// plan set" moves the first Plan Review on. Opened from the sidebar's
// "Sample Building Permit" (#/sample-permit).

const PERMIT = {
  kind: 'Residential Building Permit',
  number: 'BLD-26-0142',
  applicant: 'Daniel Okafor',
  email: 'daniel.okafor@example.com',
  phone: '(330) 555-0148',
  address: '2210 Glenwood Drive, Twinsburg, OH 44087',
  parcel: '64-01234',
};

// "Submitted" on a Blueprint tag, as in the real record
const SUBMITTED = { name: 'Submitted', color: 'light blue' };

type Tab = 'details' | 'units' | 'files' | 'inspections' | 'property' | 'activity' | 'fees' | 'contacts';
// the tabs past Activity sit in the "2 more" menu
const MORE_TABS: { value: Tab; label: string }[] = [
  { value: 'fees', label: 'Fees' },
  { value: 'contacts', label: 'Contacts' },
];

function IconAction({ label, icon: Icon, onClick }: { label: string; icon: ComponentType<{ className?: string }>; onClick: () => void }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="ghost" size="icon-sm" aria-label={label} onClick={onClick} />}>
        <Icon />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

// a section heading with its action on the right
function SectionHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-normal tracking-tight">{title}</h2>
      {children}
    </div>
  );
}

export function SamplePermitPage() {
  const [tab, setTab] = useState<Tab>('details');
  // "Create new plan set" moves the first Plan Review on: the applicant's
  // update is in, and the record waits on staff again
  const [planSet, setPlanSet] = useState(false);
  const show = (next: Tab) => {
    setTab(next);
    document.getElementById('main')?.scrollTo?.({ top: 0, behavior: 'smooth' });
  };
  const more = MORE_TABS.find((t) => t.value === tab);

  return (
    <Page
      icon={recordTypeIcon('building')}
      title={`${PERMIT.kind} #${PERMIT.number}`}
      actions={
        <>
          <IconAction label="Alerts" icon={Bell} onClick={() => toast('No alerts on this record')} />
          <IconAction label="Email the applicant" icon={Mail} onClick={() => toast(`Draft to ${PERMIT.email}`)} />
          <IconAction label="Upload a file" icon={Upload} onClick={() => toast('Choose a file to add to the record')} />
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More actions" />}>
              <MoreVertical />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => toast.success('Assigned to Maya Reyes')}>Assign to me</DropdownMenuItem>
              <DropdownMenuItem onClick={() => toast('Expiration set to one year from issuance')}>Set expiration</DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.print()}>Print</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-error" onClick={() => toast('Closing records is off in this sample')}>
                Close record
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      }
    >
      <div className="flex flex-col gap-8 lg:flex-row lg:gap-0">
        <div className="min-w-0 flex-1 lg:pr-8">
          <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
            <div className="flex items-center gap-4 border-b border-border">
              <TabsList variant="line" aria-label="Record" className="border-b-0">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="units">
                  Units
                  <Badge variant="sky" className="tabular-nums">
                    0
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="files">Files</TabsTrigger>
                <TabsTrigger value="inspections">Inspections</TabsTrigger>
                <TabsTrigger value="property">Property</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
                {/* a tab from the "2 more" menu shows here while it's open */}
                {more && <TabsTrigger value={more.value}>{more.label}</TabsTrigger>}
              </TabsList>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="sm" className="shrink-0" />}>
                  <MoreVertical data-icon="inline-start" />
                  {more ? '1 more' : '2 more'}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {MORE_TABS.filter((t) => t.value !== tab).map((t) => (
                    <DropdownMenuItem key={t.value} onClick={() => setTab(t.value)}>
                      {t.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <TabsContent value="details" className="pt-8">
              <DetailsTab onViewUnits={() => show('units')} />
            </TabsContent>
            <TabsContent value="units" className="pt-8">
              <Empty className="border border-dashed border-border">
                <EmptyHeader>
                  <EmptyTitle>No units on this permit</EmptyTitle>
                  <EmptyDescription>A single-family home has no units. Add them for duplexes and multi-family buildings.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button size="sm" onClick={() => toast('Adding units opens in GovWell')}>
                    <Plus data-icon="inline-start" /> Add units
                  </Button>
                </EmptyContent>
              </Empty>
            </TabsContent>
            <TabsContent value="files" className="pt-8">
              <FilesTab />
            </TabsContent>
            <TabsContent value="inspections" className="pt-8">
              <Empty className="border border-dashed border-border">
                <EmptyHeader>
                  <EmptyTitle>No inspections yet</EmptyTitle>
                  <EmptyDescription>Inspections open once the plan review is approved and the permit is issued.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button size="sm" variant="outline" onClick={() => toast('Scheduling opens once the permit is issued')}>
                    Schedule an inspection
                  </Button>
                </EmptyContent>
              </Empty>
            </TabsContent>
            <TabsContent value="property" className="pt-8">
              <DescriptionList layout="inline" divided>
                {[
                  ['Address', PERMIT.address],
                  ['Parcel', PERMIT.parcel],
                  ['Zoning district', 'R-2 Single-Family Residential'],
                  ['Lot size', '0.31 acres'],
                ].map(([term, value]) => (
                  <DescriptionItem key={term}>
                    <DescriptionTerm>{term}</DescriptionTerm>
                    <DescriptionDetails>{value}</DescriptionDetails>
                  </DescriptionItem>
                ))}
              </DescriptionList>
            </TabsContent>
            <TabsContent value="activity" className="pt-8">
              <EventLog aria-label={`${PERMIT.number} activity`}>
                {planSet && (
                  <EventLogItem time="Just now" tag="Staff" tagVariant="ash">
                    New plan set created
                  </EventLogItem>
                )}
                <EventLogItem time="Nov 24" tag="Staff" tagVariant="ash" tone="warning">
                  Requested an update to the plan set
                </EventLogItem>
                <EventLogItem time="Nov 21" tag="AutoCheck" tagVariant="ash" tone="muted">
                  AutoCheck found 2 plan review comments
                </EventLogItem>
                <EventLogItem time="Nov 20" tag="Applicant" tagVariant="ash" tone="info">
                  {PERMIT.applicant} submitted the application
                </EventLogItem>
              </EventLog>
            </TabsContent>
            <TabsContent value="fees" className="pt-8">
              <Empty className="border border-dashed border-border">
                <EmptyHeader>
                  <EmptyTitle>No fees yet</EmptyTitle>
                  <EmptyDescription>Fees are assessed when the plan review is approved.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            </TabsContent>
            <TabsContent value="contacts" className="pt-8">
              <Empty className="border border-dashed border-border">
                <EmptyHeader>
                  <EmptyTitle>No other contacts</EmptyTitle>
                  <EmptyDescription>Add a contractor, architect or property owner to this record.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button size="sm" variant="outline" onClick={() => toast('Adding contacts opens in GovWell')}>
                    <Plus data-icon="inline-start" /> Add a contact
                  </Button>
                </EmptyContent>
              </Empty>
            </TabsContent>
          </Tabs>
        </div>

        <WorkflowColumn planSet={planSet} onCreatePlanSet={() => setPlanSet(true)} onInspections={() => show('inspections')} />
      </div>
    </Page>
  );
}

function DetailsTab({ onViewUnits }: { onViewUnits: () => void }) {
  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4" aria-labelledby="sample-permit-applicant">
        <h2 id="sample-permit-applicant" className="text-xl font-normal tracking-tight">
          Applicant
        </h2>
        <div className="flex flex-col gap-5 border border-border bg-card p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              {/* a true circle, so rounded-full: Gold Standard with a person */}
              <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                <User className="size-5" />
              </span>
              <span className="text-lg">{PERMIT.applicant}</span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for ${PERMIT.applicant}`} />}>
                <MoreVertical />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => toast(`Draft to ${PERMIT.email}`)}>Email the applicant</DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast('Changing the applicant opens in GovWell')}>Change applicant</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="grid gap-x-8 gap-y-3 text-base sm:grid-cols-2">
            <a
              href={`mailto:${PERMIT.email}`}
              className="flex w-fit items-center gap-3 underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"
            >
              <Mail className="size-4 shrink-0 text-muted-foreground" />
              {PERMIT.email}
            </a>
            <a
              href={`tel:${PERMIT.phone.replace(/\D/g, '')}`}
              className="flex w-fit items-center gap-3 underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"
            >
              <Phone className="size-4 shrink-0 text-muted-foreground" />
              {PERMIT.phone}
            </a>
            <span className="flex items-center gap-3 sm:col-span-2">
              <MapPin className="size-4 shrink-0 text-muted-foreground" />
              {PERMIT.address}
            </span>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <SectionHead title="Related Records">
          <Button variant="outline" size="sm" onClick={() => toast('Pick a record to link to this permit')}>
            <Plus data-icon="inline-start" /> Add related records
          </Button>
        </SectionHead>
      </section>

      <section className="flex flex-col gap-4">
        <SectionHead title="Units">
          <Button variant="outline" size="sm" onClick={onViewUnits}>
            <ChevronRight data-icon="inline-start" /> View all units
          </Button>
        </SectionHead>
        <div className="grid grid-cols-2 gap-6 border border-border bg-card p-6 md:grid-cols-4">
          {['Total units', 'Needs attention', 'Due soon', 'Active'].map((label) => (
            <Stat key={label}>
              <StatLabel className="text-sm">{label}</StatLabel>
              <StatValue className="text-3xl">0</StatValue>
            </Stat>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <SectionHead title="Overview" />
        <DescriptionList layout="inline" divided>
          {(
            [
              ['Record Type', PERMIT.kind],
              ['Status', <StatusBadge key="status" status={SUBMITTED} />],
              ['Permit #', PERMIT.number],
              [
                'Record Owner',
                <span key="owner" className="text-muted-foreground">
                  Not assigned
                </span>,
              ],
              ['Submittal Date', 'November 20, 2026'],
              ['Parcel', PERMIT.parcel],
            ] as const
          ).map(([term, value]) => (
            <DescriptionItem key={term}>
              <DescriptionTerm>{term}</DescriptionTerm>
              <DescriptionDetails className="flex items-center gap-3">
                {value}
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Edit ${term}`}
                        onClick={() => toast(`Editing ${term} opens in GovWell`)}
                      />
                    }
                  >
                    <Pencil />
                  </TooltipTrigger>
                  <TooltipContent>Edit {term}</TooltipContent>
                </Tooltip>
              </DescriptionDetails>
            </DescriptionItem>
          ))}
        </DescriptionList>
      </section>
    </div>
  );
}

function FilesTab() {
  const files = [
    { name: 'plan-set-v1-2210-glenwood.pdf', meta: '14.2 MB · PDF' },
    { name: 'site-plan-2210-glenwood.pdf', meta: '2.4 MB · PDF' },
    { name: 'contractor-license.pdf', meta: '310 KB · PDF' },
  ];
  return (
    <div className="flex flex-col gap-2">
      {files.map((f) => (
        <Attachment key={f.name}>
          <AttachmentMedia>
            <FileText />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{f.name}</AttachmentTitle>
            <AttachmentDescription>{f.meta}</AttachmentDescription>
          </AttachmentContent>
          <AttachmentTrigger aria-label={`Open ${f.name}`} onClick={() => toast(`Opening ${f.name}`)} />
        </Attachment>
      ))}
    </div>
  );
}

// the record's step number: a true circle, Gold Standard with Slate type
function StepNumber({ n }: { n: number }) {
  return (
    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm text-primary-foreground">
      {n}
    </span>
  );
}

function StepMenu({ name }: { name: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for ${name}`} />}>
        <MoreVertical />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => toast.success(`${name} assigned to Maya Reyes`)}>Assign to me</DropdownMenuItem>
        <DropdownMenuItem onClick={() => toast('Due date set to 10 business days out')}>Set a due date</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function WorkflowColumn({
  planSet,
  onCreatePlanSet,
  onInspections,
}: {
  planSet: boolean;
  onCreatePlanSet: () => void;
  onInspections: () => void;
}) {
  return (
    <aside aria-label="Workflow" className="flex flex-col gap-5 lg:w-[22rem] lg:shrink-0 lg:border-l lg:border-border lg:pl-8">
      {/* where the record stands, on a muted panel */}
      <div role="status" className="flex items-start gap-4 border border-border bg-muted p-5">
        <HourglassIcon className="mt-1 size-5 shrink-0" />
        <p className="text-lg leading-snug">
          {planSet ? 'Waiting on staff to review the new plan set.' : 'Waiting for applicant to update application.'}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <WorkflowIcon className="size-5" />
          <h2 className="text-xl font-normal tracking-tight">Workflows</h2>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="xs" aria-label="Workflows: 1" />}>
              1 <ChevronDown data-icon="inline-end" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={() => toast('Default is the only workflow on this record')}>Default</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Edit workflows"
                onClick={() => toast('Editing workflows opens in GovWell')}
              />
            }
          >
            <Pencil />
          </TooltipTrigger>
          <TooltipContent>Edit workflows</TooltipContent>
        </Tooltip>
      </div>

      {/* the workflow in use, on a Gold Standard tag */}
      <Badge variant="default" className="w-fit">
        Default
      </Badge>

      <ol className="flex flex-col gap-4">
        <li className="flex flex-col gap-4 border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <StepNumber n={1} />
              <h3 className="text-lg">Plan Review</h3>
            </div>
            <StepMenu name="Plan Review" />
          </div>
          <p className="text-muted-foreground">
            {planSet ? 'A new plan set is in. Review it to move the permit on.' : 'An update to the plan set has been requested.'}
          </p>
          <div className="flex gap-2">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="View the plan set"
                    onClick={() => toast(`Opening plan-set-${planSet ? 'v2' : 'v1'}-2210-glenwood.pdf`)}
                  />
                }
              >
                <Eye />
              </TooltipTrigger>
              <TooltipContent>View the plan set</TooltipContent>
            </Tooltip>
            {/* the step's main action: the default button, Soft Black that
                turns Gold Standard on hover */}
            <Button
              className="flex-1"
              disabled={planSet}
              onClick={() => {
                onCreatePlanSet();
                toast.success('New plan set created', { description: 'The record is waiting on staff review.' });
              }}
            >
              <Upload data-icon="inline-start" /> {planSet ? 'Plan set created' : 'Create new plan set'}
            </Button>
          </div>
        </li>
        <li className="flex flex-col gap-4 border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <StepNumber n={1} />
              <h3 className="text-lg">Plan Review</h3>
            </div>
            <StepMenu name="the second Plan Review" />
          </div>
          <Button className="w-fit" onClick={onInspections}>
            <ChevronRight data-icon="inline-start" /> Go to Inspections tab
          </Button>
        </li>
      </ol>
    </aside>
  );
}
