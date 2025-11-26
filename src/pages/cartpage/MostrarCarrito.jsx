import { useEffect, useState } from "react";
import { useCarrito } from "../../context/CarritoContext";
import { formatCurrency, formatNumber } from "../../util/funciones";
import Swal from 'sweetalert2';
import { Link } from "react-router-dom";

const MostrarCarrito = () => {
    const { carrito, eliminarDelCarrito, actualizarCantidad, vaciarCarrito, enviarPedido } = useCarrito();
    const [total, setTotal] = useState(0);
    const [totalItems, setTotalItems] = useState(0);
    const [shipping, setShipping] = useState(3);
    const [impuesto, setImpuesto] = useState(16);
    const [totalFinal, setTotalFinal] = useState(0);

    // Calcular total cada vez que cambia el carrito
    useEffect(() => {
        const suma = carrito.reduce((acc, item) => acc + (item.price * item.cantidad), 0);
        setTotal(suma);
        
        const items = carrito.reduce((acc, item) => acc + item.cantidad, 0);
        setTotalItems(items);
        

        const impuestoCalculado = (suma * impuesto) / 100;
        const totalFinalCalculado = suma + shipping + impuestoCalculado;
        setTotalFinal(totalFinalCalculado);
        
    }, [carrito, shipping, impuesto]); 

    return (
        <>
            <div className="container-fluid py-5">
                <div className="container py-5">
                    <div className="table-responsive">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th scope="col">Img</th>
                                    <th scope="col">Name</th>
                                    <th scope="col">Codigo</th>
                                    <th scope="col">Price</th>
                                    <th scope="col">Quantity</th>
                                    <th scope="col">Total</th>
                                    <th scope="col">Handle</th>
                                </tr>
                            </thead>
                            <tbody>
                                {carrito.map((item) => (
                                    <tr key={item.id}> {/* ✅ Agregar key prop */}
                                        <td>
                                            <img src={item.thumbnail} alt={item.title} className="img-fluid" width={60} />
                                        </td>
                                        <td scope="row">
                                            <p className="mb-0 py-4">{item.title}</p>
                                        </td>
                                        <td>
                                            <p className="mb-0 py-4">{item.sku}</p>
                                        </td>
                                        <td>
                                            <p className="mb-0 py-4">{formatCurrency(item.price)}$</p>
                                        </td>
                                        <td>
                                            <div className="input-group quantity py-4" >
                                                <div className="input-group-btn">
                                                    <button className="btn btn-sm btn-minus rounded-circle btn-danger me-1" onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}>
                                                        <i className="fa fa-minus" />
                                                    </button>
                                                </div>
                                                <input
                                                    type="text"
                                                    value={item.cantidad}
                                                    onChange={(e) => {
                                                        const valor = parseInt(e.target.value);
                                                        // Validar rango
                                                        if (valor >= 1 && valor <= item.stock) {
                                                            actualizarCantidad(item.id, valor);
                                                        } else if (valor > item.stock) {
                                                            Swal.fire({
                                                                icon: 'warning',
                                                                title: 'Stock insuficiente',
                                                                text: `Solo hay ${item.stock} unidades disponibles.`,
                                                                confirmButtonText: 'Aceptar',
                                                                confirmButtonColor: '#0d6efd',
                                                            }).then(() => {
                                                                actualizarCantidad(item.id, item.stock);
                                                            });
                                                        } else if (valor < 1) {
                                                            Swal.fire({
                                                                title: '¿Eliminar del carrito?',
                                                                text: 'Esta acción no se puede deshacer.',
                                                                icon: 'question',
                                                                showCancelButton: true,
                                                                confirmButtonText: 'Sí, eliminar',
                                                                cancelButtonText: 'Cancelar',
                                                                confirmButtonColor: '#dc3545',
                                                                cancelButtonColor: '#6c757d',
                                                            }).then((result) => {
                                                                if (result.isConfirmed) {
                                                                    eliminarDelCarrito(item.id);
                                                                } else {
                                                                    actualizarCantidad(item.id, 1);
                                                                }
                                                            });
                                                        }
                                                    }}
                                                    className="me-2"
                                                    style={{ width: '45px', textAlign: 'center' }}
                                                />
                                                <div className="input-group-btn">
                                                    <button className="btn btn-sm btn-plus rounded-circle btn-success" onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}>
                                                        <i className="fa fa-plus" />
                                                    </button>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <p className="mb-0 py-4">{formatCurrency(item.cantidad * item.price)}</p>
                                        </td>
                                        <td className="py-4">
                                            <button className="btn btn-md rounded-circle bg-light border" onClick={() => eliminarDelCarrito(item.id)}>
                                                <i className="fa fa-times text-danger" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="mt-5">
                        <button className="btn btn-primary rounded-pill px-4 py-3" type="button" onClick={()=>{vaciarCarrito()}}>Vaciar Carrito</button>
                    </div>
                    
                    <div className="row g-4 justify-content-end">
                        <div className="col-8" />
                        
                        <div className="col-sm-8 col-md-7 col-lg-6 col-xl-4">
                            <div className="bg-light rounded">
                                <div className="p-4">
                                    <h1 className="display-6 mb-4">Cart <span className="fw-normal">Total</span></h1>
                                    <div className="d-flex justify-content-between mb-4">
                                        <h5 className="mb-0 me-4">Subtotal:</h5>
                                        <p className="mb-0">${formatCurrency(total)}</p>
                                    </div>
                                    <div className="d-flex justify-content-between">
                                        <h5 className="mb-0 me-4">Shipping</h5>
                                        <div>
                                            <p className="mb-0">Flat rate: ${formatNumber(shipping)}</p> {/* ✅ Cambié % por valor fijo */}
                                        </div>
                                    </div>
                                    <div className="d-flex justify-content-between">
                                        <h5 className="mb-0 me-4">IVA {impuesto}%</h5>
                                        <div>
                                            <p className="mb-0">${formatCurrency((total * impuesto) / 100)}</p>
                                        </div> 
                                    </div>
                                                                        
                                </div>
                                <div className="py-4 mb-4 border-top border-bottom d-flex justify-content-between">
                                    <h5 className="mb-0 ps-4 me-4">Total</h5>
                                    <p className="mb-0 pe-4">${formatCurrency(totalFinal)}</p> {/* ✅ Ahora mostrará el total correcto */}
                                </div>
                                <Link to={"/cheackout"}  
                                    className="btn btn-primary rounded-pill px-4 py-3 text-uppercase mb-4 ms-4" 
                                    type="button"
                                    >
                                        Proceed Checkout
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default MostrarCarrito;