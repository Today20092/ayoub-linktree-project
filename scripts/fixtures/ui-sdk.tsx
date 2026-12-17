import * as React from 'react'
import { createRoot } from 'react-dom/client'
import { Button, buttonVariants } from '../../src/components/ui/button'
import { Checkbox } from '../../src/components/ui/checkbox'
import { Label } from '../../src/components/ui/label'
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '../../src/components/ui/accordion'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '../../src/components/ui/dropdown-menu'
import { Progress } from '../../src/components/ui/progress'

import { Calendar } from '../../src/components/ui/calendar'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
} from '../../src/components/ui/dialog'
import { Toaster, toast } from '../../src/components/ui/toast'

function Fixture() {
  const [date, setDate] = React.useState('2026-11-10')
  const [submitted, setSubmitted] = React.useState(false)
  const [checked, setChecked] = React.useState(false)
  const [pinned, setPinned] = React.useState(false)
  return (
    <main>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setSubmitted(true)
        }}
      >
        <Button>Ordinary command</Button>
        <Button type="submit">Submit fixture</Button>
        <output>{submitted ? 'Submitted' : 'Not submitted'}</output>
      </form>
      <a className={buttonVariants()} href="#destination">
        Native destination
      </a>
      <div>
        <Label htmlFor="fixture-checkbox">Fixture consent</Label>
        <Checkbox
          id="fixture-checkbox"
          checked={checked}
          onCheckedChange={(value) => setChecked(value === true)}
        />
      </div>
      <Accordion>
        <AccordionItem value="first">
          <AccordionTrigger>First answer</AccordionTrigger>
          <AccordionContent>First content</AccordionContent>
        </AccordionItem>
        <AccordionItem value="second">
          <AccordionTrigger>Second answer</AccordionTrigger>
          <AccordionContent>Second content</AccordionContent>
        </AccordionItem>
        <AccordionItem value="disabled" disabled>
          <AccordionTrigger>Disabled answer</AccordionTrigger>
          <AccordionContent>Disabled content</AccordionContent>
        </AccordionItem>
      </Accordion>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button />}>
          Fixture menu
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Fixture actions</DropdownMenuLabel>
            <DropdownMenuItem>Normal action</DropdownMenuItem>
            <DropdownMenuCheckboxItem
              checked={pinned}
              onCheckedChange={setPinned}
            >
              Pin item
            </DropdownMenuCheckboxItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>More actions</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuGroup>
                  <DropdownMenuItem>Nested action</DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <Progress value={37} aria-label="Fixture progress" />
      <Dialog>
        <DialogTrigger render={<Button />}>Choose date</DialogTrigger>
        <DialogContent>
          <DialogTitle>Event date</DialogTitle>
          <Calendar
            captionLayout="dropdown"
            value={date}
            onValueChange={(value) => {
              if (typeof value === 'string') setDate(value)
            }}
          />
          <Button onClick={() => toast.success(date)}>Show date</Button>
        </DialogContent>
      </Dialog>
      <Toaster />
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<Fixture />)
