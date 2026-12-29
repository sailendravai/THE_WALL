import { getMessages } from '@/app/actions/messages'
import { isOwner } from '@/app/actions/owner'
import { MessageWall } from '@/components/message-wall'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const [initialMessages, initialIsOwner] = await Promise.all([getMessages(), isOwner()])
  return <MessageWall initialMessages={initialMessages} initialIsOwner={initialIsOwner} />
}
