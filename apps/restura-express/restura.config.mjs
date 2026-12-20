const config = {
	// The @restura/core configuration
	core: {
		port: 3000, // This is the port the server will listen on
		host: 'localhost',
		env: 'development'
	},
	/** @type {import('@restura/core').ResturaConfigSchema} */
	restura: {
		authToken: process.env.RESTURA_AUTH_TOKEN, // set in .env; see .env.example
		scratchDatabaseSuffix: 'josh'
	}
};

export default config;
