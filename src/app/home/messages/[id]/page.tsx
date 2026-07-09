import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { sendMessage } from '@/app/actions/messages';

export default async function DirectMessagesPage({ params }: { params: { id: string } }) {
  const { id } = await params;
  const session = await getSession();
  
  if (!session.isLoggedIn) redirect('/login');

  const otherUser = await prisma.user.findUnique({ where: { id } });
  if (!otherUser) notFound();

  // Verify friendship
  const friendship = await prisma.friendship.findFirst({
    where: {
      status: 'ACCEPTED',
      OR: [
        { requester_id: session.userId, addressee_id: id },
        { requester_id: id, addressee_id: session.userId }
      ]
    }
  });

  if (!friendship) {
    return (
      <div className="max-w-3xl mx-auto w-full p-4 md:p-8 text-center mt-12">
        <div className="bg-red-50 text-red-800 p-6 rounded-lg border border-red-200">
          <h2 className="text-xl font-bold mb-2">Not Friends</h2>
          <p>You can only send direct messages to your confirmed friends.</p>
          <Link href="/home/friends" className="text-blue-600 font-bold hover:underline mt-4 inline-block">Back to Friends</Link>
        </div>
      </div>
    );
  }

  // Fetch messages
  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { sender_id: session.userId, recipient_id: id },
        { sender_id: id, recipient_id: session.userId }
      ]
    },
    orderBy: { sent_at: 'asc' },
    include: { sender: true }
  });

  // Mark unread as read (Simple implementation for prototype)
  const unreadMessages = messages.filter(m => m.recipient_id === session.userId && m.read_at === null);
  if (unreadMessages.length > 0) {
    await prisma.message.updateMany({
      where: { id: { in: unreadMessages.map(m => m.id) } },
      data: { read_at: new Date() }
    });
  }

  return (
    <div className="max-w-3xl mx-auto w-full p-4 md:p-8 flex flex-col h-[calc(100vh-140px)]">
      <div className="bg-white rounded-lg shadow-sm border border-blue-200 flex flex-col flex-grow overflow-hidden">
        
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 flex items-center space-x-3 shadow-md z-10">
          <Link href="/home/friends" className="text-blue-200 hover:text-white mr-2 text-xl font-bold">
            ←
          </Link>
          <div className="w-10 h-10 rounded-full bg-white text-blue-700 flex items-center justify-center font-bold text-lg">
            {otherUser.first_name[0]}{otherUser.last_name[0]}
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight"><Link href={`/home/profile/${otherUser.id}`} className="hover:underline">{otherUser.first_name} {otherUser.last_name}</Link></h2>
            <div className="text-xs text-blue-200">Direct Messages</div>
          </div>
        </div>

        {/* Messages Window */}
        <div className="flex-grow bg-blue-50/50 p-4 overflow-y-auto space-y-4">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-400 bg-white px-4 py-2 rounded-full text-sm shadow-sm border border-gray-100">Say hello to {otherUser.first_name}!</p>
            </div>
          ) : (
            messages.map(m => {
              const isMine = m.sender_id === session.userId;
              return (
                <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] p-3 rounded-2xl ${isMine ? 'bg-blue-500 text-white rounded-br-sm' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'}`}>
                    <div className="whitespace-pre-wrap text-sm">{m.content}</div>
                    <div className={`text-[10px] mt-1 text-right ${isMine ? 'text-blue-200' : 'text-gray-400'}`}>
                      {new Date(m.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Input Area */}
        <div className="bg-gray-100 p-4 border-t border-gray-200">
          <form action={sendMessage} className="flex space-x-2">
            <input type="hidden" name="recipient_id" value={otherUser.id} />
            <input 
              type="text" 
              name="content" 
              required 
              placeholder="Type a message..." 
              autoComplete="off"
              className="flex-grow px-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-400 outline-none" 
            />
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white w-12 flex items-center justify-center rounded-full font-bold transition active:scale-95 shadow-sm">
              ↑
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
