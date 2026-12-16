
async function fetchPrecio(surface, bedrooms, restrooms){
    try {

        const url = new URL('http://localhost:5000/predict');


        //Parámetros generales
        url.searchParams.set("surface", surface);
        url.searchParams.set("bedrooms", bedrooms);
        url.searchParams.set("restrooms", restrooms);


        const result = await fetch(url);
        if(!result.ok){
            throw new Error("La respuesta ha sido fallida");
        }
        const datos = await result.json();
        

        return {
            data: datos,
            error: null
        };

    } catch (e) {
        if (e instanceof Error) {
            if(e.name !== "AbortError"){
                consoleError(e);
            }

            return {
                data: [],
                error: {
                    name: e.name,
                    message: e.message
                }
            };
        }

        return {
            data: [],
            error: {
                name: "UnknownError",
                message: "Error desconocido en la API"
            }
        };
    }
}



export {
    fetchPrecio
}