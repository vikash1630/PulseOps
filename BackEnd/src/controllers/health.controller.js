export const healthCheck = (req, res) => {
    res.status(200).json({
        success: true,
        message: "PulseOps API is running",
        data: {
            service: "PulseOps API",
            status: "healthy",
            uptime: Math.floor(process.uptime()),
            timestamp: new Date().toISOString()
        }
    });
};