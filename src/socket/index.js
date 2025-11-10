import { AppUser, InstOrgUser, InstCollegeUser } from '../models';

io.on('connection', (socket) => {
    // Handle subscribe event
    socket.on('subscribe', async (personId, orgId) => {
        try {
            const getInstOrgReceiverData = await InstOrgUser.findOne({
                where: { personId, orgId },
            }) || await InstCollegeUser.findOne({
                where: { personId, orgId },
            });

            if (getInstOrgReceiverData) {
                const channelName = `user_${personId}_${orgId}`;
                socket.data.personId = personId;
                socket.data.orgId = orgId;

                await AppUser.update(
                    { isUserOnline: true },
                    { where: { personId: personId } }
                );

                let sendData = {
                    action: 'userIsOnline',
                    message: 'User online successfully',
                    data: {
                        personId, orgId
                    }
                };
                socket.broadcast.emit('userIsOnline', sendData);
                socket.join(channelName);
            }

        } catch (error) {
            console.error('Error in subscribe event:', error.message);
        }
    });

    // Handle disconnect event
    socket.on('disconnect', async () => {
        try {
            const { personId, orgId } = socket.data;
            if (personId && orgId) {
                await AppUser.update({
                    isUserOnline: false
                }, {
                    where: { personId: personId }
                });

                let sendData = {
                    action: 'userIsOffline',
                    message: 'User is offline successfully',
                    data: {
                        personId, orgId
                    }
                };
                socket.broadcast.emit('userIsOffline', sendData);
            } else {
                console.log('No user or organization data found for disconnect.');
            }
        } catch (error) {
            console.error('Error during disconnect:', error.message);
        }
    });
});

