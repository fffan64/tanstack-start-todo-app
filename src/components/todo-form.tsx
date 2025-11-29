import { useRef, useState } from 'react'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { LoadingSwap } from './ui/loading-swap'
import { PlusIcon } from 'lucide-react'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import z, { set } from 'zod'
import { db } from '@/db'
import { todos } from '@/db/schema'
import { redirect } from '@tanstack/react-router'
import { eq } from 'drizzle-orm'

const addTodo = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ name: z.string().min(1) }))
  .handler(async ({ data }) => {
    await db.insert(todos).values({ ...data, isComplete: false })

    throw redirect({ to: '/' })
  })

const updateTodo = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ id: z.string().min(1), name: z.string().min(1) }))
  .handler(async ({ data }) => {
    await db.update(todos).set(data).where(eq(todos.id, data.id))

    throw redirect({ to: '/' })
  })

export function TodoForm({
  todo,
}: {
  todo?: { id: string; name: string; isComplete: boolean }
}) {
  const nameRef = useRef<HTMLInputElement>(null)
  const [isLoading, setIsLoading] = useState(false)
  const addTodoFn = useServerFn(addTodo)
  const updateTodoFn = useServerFn(updateTodo)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const name = nameRef.current?.value
    if (!name) return
    setIsLoading(true)
    if (todo) {
      await updateTodoFn({ data: { id: todo.id, name } })
    } else {
      await addTodoFn({ data: { name } })
    }
    setIsLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        autoFocus
        ref={nameRef}
        placeholder="Enter your todo..."
        className="flex-1"
        aria-label="Name"
        defaultValue={todo?.name}
      />
      <Button type="submit" disabled={isLoading}>
        <LoadingSwap isLoading={isLoading} className="flex gap-2 items-center">
          {todo ? (
            'Update'
          ) : (
            <>
              <PlusIcon /> Add
            </>
          )}
        </LoadingSwap>
      </Button>
    </form>
  )
}
