'use client'

import { useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface SelectPickerProps {
  fields: string[]
  selected: string[]
  onChange: (selected: string[]) => void
}

export function SelectPicker({ fields, selected, onChange }: SelectPickerProps) {
  const [open, setOpen] = useState(false)

  function toggle(field: string) {
    onChange(selected.includes(field) ? selected.filter(f => f !== field) : [...selected, field])
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="h-8 w-full justify-start font-normal text-xs">
          {selected.length === 0 ? (
            <span className="text-muted-foreground">All fields</span>
          ) : (
            <div className="flex gap-1 flex-wrap">
              {selected.slice(0, 3).map(f => <Badge key={f} variant="secondary" className="text-xs">{f}</Badge>)}
              {selected.length > 3 && <Badge variant="secondary" className="text-xs">+{selected.length - 3}</Badge>}
            </div>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0">
        <Command>
          <CommandInput placeholder="Search fields..." />
          <CommandList>
            <CommandEmpty>No fields found.</CommandEmpty>
            {fields.map(field => (
              <CommandItem key={field} onSelect={() => toggle(field)} className="cursor-pointer">
                <Checkbox checked={selected.includes(field)} className="mr-2" readOnly />
                <span className="font-mono text-xs">{field}</span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
